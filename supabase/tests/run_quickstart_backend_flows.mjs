import { readFileSync } from "node:fs";

const config = loadEnv("apps/mobile/.env");
const supabaseUrl = config.EXPO_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const anonKey = config.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!anonKey) {
  throw new Error("Missing EXPO_PUBLIC_SUPABASE_ANON_KEY in apps/mobile/.env");
}

const seed = {
  customer: { email: "dxt@gmail.com", password: "123456", role: "CUSTOMER" },
  driver: { email: "dxt1@gmail.com", password: "123456", role: "DRIVER" },
  admin: { email: "dxt2@gmail.com", password: "123456", role: "ADMIN" },
  customerProfileId: "20000000-0000-4000-8000-000000000101",
  driverProfileId: "30000000-0000-4000-8000-000000000102"
};

const results = [];
const tokens = {};
const users = {};

await record("Flow 1 auth routes by backend role", async () => {
  for (const key of ["customer", "driver", "admin"]) {
    const auth = await signIn(seed[key]);
    tokens[key] = auth.accessToken;
    users[key] = await getCurrentAppUser(auth.userId, tokens[key]);
    assert(users[key].role === seed[key].role, `${key} role was ${users[key].role}`);
    assert(users[key].is_active === true, `${key} profile is inactive`);
  }
  return "seeded CUSTOMER, DRIVER, and ADMIN sign in and expose trusted active roles";
});

let deliveryOrder;
let rideOrder;
await record("Flow 2 customer creates persisted backend orders", async () => {
  deliveryOrder = await createOrder("DELIVERY");
  rideOrder = await createOrder("RIDE");
  const customerOrders = await rest("GET", "/orders?select=id,customer_id,status,service_type", { token: tokens.customer });
  assert(customerOrders.ok, errorMessage(customerOrders));
  const ids = new Set(customerOrders.body.map((order) => order.id));
  assert(ids.has(deliveryOrder.id) && ids.has(rideOrder.id), "created orders were not visible after reload query");
  assert(customerOrders.body.every((order) => order.customer_id === seed.customerProfileId), "customer saw another customer's order");
  assert(deliveryOrder.status === "SUBMITTED" && rideOrder.status === "SUBMITTED", "created orders were not SUBMITTED");
  return "delivery and ride orders persisted with backend IDs and customer-scoped reads";
});

let assignedOrder;
await record("Flow 3 admin assigns driver", async () => {
  const assigned = await rpc("assign_driver", tokens.admin, {
    p_driver_id: seed.driverProfileId,
    p_expected_version: deliveryOrder.version,
    p_order_id: deliveryOrder.id,
    p_reason: "Quickstart validation assignment"
  });
  assert(assigned.ok, errorMessage(assigned));
  assignedOrder = assigned.body[0] ?? assigned.body;
  assert(assignedOrder.status === "ASSIGNED", "assigned order did not move to ASSIGNED");
  const assignment = await rest("GET", `/assignments?select=*&order_id=eq.${deliveryOrder.id}&driver_id=eq.${seed.driverProfileId}&status=eq.ACTIVE`, { token: tokens.admin });
  assert(assignment.ok && assignment.body.length > 0, "active assignment was not persisted");
  return "admin assignment persisted and created an active assignment";
});

await record("Flow 4 driver updates assigned order status", async () => {
  const visible = await rest("GET", `/orders?select=id,status,version&id=eq.${deliveryOrder.id}`, { token: tokens.driver });
  assert(visible.ok && visible.body.length === 1, "driver could not see assigned order");
  const updated = await rpc("update_driver_status", tokens.driver, {
    p_expected_version: visible.body[0].version,
    p_new_status: "ACCEPTED",
    p_note: "Quickstart validation status update",
    p_order_id: deliveryOrder.id
  });
  assert(updated.ok, errorMessage(updated));
  const updatedOrder = updated.body[0] ?? updated.body;
  assert(updatedOrder.status === "ACCEPTED", "driver status update did not persist");
  const events = await rest("GET", `/order_status_events?select=*&order_id=eq.${deliveryOrder.id}&new_status=eq.ACCEPTED`, { token: tokens.driver });
  assert(events.ok && events.body.length > 0, "driver status event was not visible");
  return "driver saw the assignment and persisted the next allowed status";
});

await record("Flow 5 admin manually reviews QR payments", async () => {
  const confirmOrder = await createOrder("DELIVERY");
  const rejectOrder = await createOrder("RIDE");
  const confirmReview = await rpc("review_qr_payment", tokens.admin, {
    p_decision: "CONFIRMED",
    p_expected_version: confirmOrder.version,
    p_order_id: confirmOrder.id,
    p_rejection_reason: null
  });
  assert(confirmReview.ok, errorMessage(confirmReview));
  const rejectReview = await rpc("review_qr_payment", tokens.admin, {
    p_decision: "REJECTED",
    p_expected_version: rejectOrder.version,
    p_order_id: rejectOrder.id,
    p_rejection_reason: "Quickstart validation rejection"
  });
  assert(rejectReview.ok, errorMessage(rejectReview));
  const reviewed = await rest("GET", `/payment_reviews?select=*&order_id=in.(${confirmOrder.id},${rejectOrder.id})`, { token: tokens.admin });
  assert(reviewed.ok, errorMessage(reviewed));
  assert(reviewed.body.some((review) => review.status === "CONFIRMED" && review.reviewed_by_user_id), "confirmed review metadata missing");
  assert(reviewed.body.some((review) => review.status === "REJECTED" && review.rejection_reason), "rejected review reason missing");
  return "manual confirm and reject decisions persisted without gateway credentials";
});

await record("Flow 6 required denials", async () => {
  const customerAssign = await rpc("assign_driver", tokens.customer, {
    p_driver_id: seed.driverProfileId,
    p_expected_version: rideOrder.version,
    p_order_id: rideOrder.id,
    p_reason: "Denied quickstart validation"
  });
  const signedOutOrders = await rest("GET", "/orders?select=*");
  assert(!customerAssign.ok, "customer assignment was not denied");
  assert(!signedOutOrders.ok || signedOutOrders.body.length === 0, "signed-out protected read returned rows");
  return "non-admin assignment and signed-out protected reads were denied";
});

await record("Flow 7 gradual migration switches are explicit", async () => {
  const dataSourceConfig = readFileSync("apps/mobile/src/services/data/dataSourceConfig.ts", "utf8");
  assert(dataSourceConfig.includes('adminOrders: "backend"'), "admin backend flag missing");
  assert(dataSourceConfig.includes('customerOrders: "backend"'), "customer backend flag missing");
  assert(dataSourceConfig.includes('driverOrders: "backend"'), "driver backend flag missing");
  assert(dataSourceConfig.includes('paymentReview: "backend"'), "payment review backend flag missing");
  assert(dataSourceConfig.includes('adminOrders: "fixture"'), "fixture fallback flags missing");
  return "backend-backed flows and explicit fixture fallback mode are both present";
});

for (const result of results) {
  console.log(`${result.name}: ${result.status} - ${result.note}`);
}

if (results.some((result) => result.status === "FAIL")) {
  process.exitCode = 1;
}

async function record(name, callback) {
  try {
    results.push({ name, status: "PASS", note: await callback() });
  } catch (error) {
    results.push({ name, status: "FAIL", note: error instanceof Error ? error.message : "Unexpected error" });
  }
}

async function createOrder(serviceType) {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const result = await rest("POST", "/orders", {
    token: tokens.customer,
    body: {
      client_request_id: `quickstart-${serviceType.toLowerCase()}-${suffix}`,
      customer_id: seed.customerProfileId,
      destination_address: `${serviceType} destination`,
      destination_contact_name: "Quickstart Receiver",
      destination_contact_phone: "+15558880002",
      pickup_address: `${serviceType} pickup`,
      pickup_contact_name: "Quickstart Sender",
      pickup_contact_phone: "+15558880001",
      schedule_preference: "Now",
      service_type: serviceType
    }
  });
  assert(result.ok && Array.isArray(result.body) && result.body[0]?.id, errorMessage(result) || `create order failed with ${result.status}`);
  return result.body[0];
}

async function signIn({ email, password }) {
  const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      "content-type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });
  const body = await response.json();
  assert(response.ok && body.access_token && body.user?.id, `Could not sign in ${email}: ${body.error_description ?? body.msg ?? response.status}`);
  return { accessToken: body.access_token, userId: body.user.id };
}

async function getCurrentAppUser(authUserId, token) {
  const result = await rest("GET", `/app_users?select=id,role,is_active&auth_user_id=eq.${authUserId}`, { token });
  assert(result.ok && result.body.length === 1, errorMessage(result) || "app profile not found");
  return result.body[0];
}

async function rpc(name, token, body) {
  return rest("POST", `/rpc/${name}`, { token, body });
}

async function rest(method, path, options = {}) {
  const headers = {
    apikey: anonKey,
    "content-type": "application/json",
    prefer: "return=representation"
  };
  if (options.token) {
    headers.authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(`${supabaseUrl}/rest/v1${path}`, {
    method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  return { ok: response.ok, status: response.status, body: await parseBody(response) };
}

async function parseBody(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function loadEnv(path) {
  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1)];
      })
  );
}

function errorMessage(result) {
  if (!result.body || typeof result.body !== "object") {
    return "";
  }
  return result.body.message ?? result.body.msg ?? result.body.error_description ?? "";
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
