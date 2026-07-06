import { readFileSync } from "node:fs";

const config = loadEnv("apps/mobile/.env");
const supabaseUrl = config.EXPO_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const anonKey = config.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!anonKey) {
  throw new Error("Missing EXPO_PUBLIC_SUPABASE_ANON_KEY in apps/mobile/.env");
}

const seed = {
  customer: { email: "dxt@gmail.com", password: "123456" },
  driver: { email: "dxt1@gmail.com", password: "123456" },
  admin: { email: "dxt2@gmail.com", password: "123456" },
  customerProfileId: "20000000-0000-4000-8000-000000000101",
  driverProfileId: "30000000-0000-4000-8000-000000000102",
  adminUserId: "10000000-0000-4000-8000-000000000103",
  assignedOrderId: "40000000-0000-4000-8000-000000000201",
  unassignedOrderId: "40000000-0000-4000-8000-000000000202",
  activeAssignmentId: "50000000-0000-4000-8000-000000000201",
  statusEventId: "60000000-0000-4000-8000-000000000201",
  paymentReviewId: "70000000-0000-4000-8000-000000000201"
};

const tokens = {
  customer: await signIn(seed.customer),
  driver: await signIn(seed.driver),
  admin: await signIn(seed.admin)
};

const adminOrders = await rest("GET", "/orders?select=id,customer_id,status,payment_status,version", {
  token: tokens.admin
});
const otherDriverAssignment = await ensureOtherDriverAssignment();
const customerOrders = await rest("GET", "/orders?select=id,customer_id,status,payment_status,version", {
  token: tokens.customer
});
const driverOrders = await rest("GET", "/orders?select=id,customer_id,status,payment_status,version", {
  token: tokens.driver
});
const otherCustomerOrder = adminOrders.body.find((order) => order.customer_id !== seed.customerProfileId);
const assignedOrder = adminOrders.body.find((order) => order.id === seed.assignedOrderId);
const unassignedOrder = adminOrders.body.find((order) => order.id === seed.unassignedOrderId);

const cases = [
  ...["app_users", "customer_profiles", "driver_profiles", "orders", "assignments", "order_status_events", "payment_reviews"].map((table, index) => ({
    id: `RLS-00${index + 1}`,
    run: () => expectNoRows(rest("GET", `/${table}?select=*`))
  })),
  {
    id: "RLS-008",
    run: () => requireData(otherCustomerOrder, "requires a second customer-owned order", () =>
      expectNoRows(rest("GET", `/orders?select=*&customer_id=eq.${otherCustomerOrder.customer_id}`, { token: tokens.customer }))
    )
  },
  {
    id: "RLS-008A",
    run: () => requireData(otherCustomerOrder, "requires a second customer-owned order", () =>
      expectNoRows(rest("GET", `/orders?select=*&id=eq.${otherCustomerOrder.id}`, { token: tokens.customer }))
    )
  },
  {
    id: "RLS-008B",
    run: () => requireData(otherCustomerOrder, "requires a second customer-owned order", async () => {
      const related = await Promise.all([
        rest("GET", `/assignments?select=*&order_id=eq.${otherCustomerOrder.id}`, { token: tokens.customer }),
        rest("GET", `/order_status_events?select=*&order_id=eq.${otherCustomerOrder.id}`, { token: tokens.customer }),
        rest("GET", `/payment_reviews?select=*&order_id=eq.${otherCustomerOrder.id}`, { token: tokens.customer })
      ]);
      return related.every((result) => isNoRows(result)) ? pass("no related operational rows returned") : fail("related operational rows were visible");
    })
  },
  {
    id: "RLS-009",
    run: () => expectNoRows(rest("GET", `/orders?select=*&id=eq.${seed.unassignedOrderId}`, { token: tokens.driver }))
  },
  {
    id: "RLS-009A",
    run: () => expectNoRows(rest("GET", `/orders?select=*&id=eq.${seed.unassignedOrderId}`, { token: tokens.driver }))
  },
  {
    id: "RLS-009B",
    run: () => expectNoRows(rest("GET", `/orders?select=*&id=eq.${otherDriverAssignment.orderId}`, { token: tokens.driver }))
  },
  {
    id: "RLS-010",
    run: () => expectNoRows(rest("GET", `/assignments?select=*&id=eq.${otherDriverAssignment.assignmentId}`, { token: tokens.driver }))
  },
  {
    id: "RLS-011",
    run: () => expectDenied(
      rest("POST", "/assignments", {
        token: tokens.customer,
        body: {
          assigned_by_user_id: seed.adminUserId,
          driver_id: seed.driverProfileId,
          order_id: seed.unassignedOrderId,
          status: "ACTIVE"
        }
      })
    )
  },
  {
    id: "RLS-012",
    run: () => expectDenied(
      rest("POST", "/assignments", {
        token: tokens.driver,
        body: {
          assigned_by_user_id: seed.adminUserId,
          driver_id: seed.driverProfileId,
          order_id: seed.unassignedOrderId,
          status: "ACTIVE"
        }
      })
    )
  },
  {
    id: "RLS-013",
    run: () => expectDenied(rpc("assign_driver", tokens.customer, assignPayload()))
  },
  {
    id: "RLS-014",
    run: () => expectDenied(rpc("assign_driver", tokens.driver, assignPayload()))
  },
  {
    id: "RLS-014A",
    run: () => expectDenied(rest("PATCH", `/orders?id=eq.${seed.unassignedOrderId}`, { token: tokens.customer, body: { status: "ASSIGNED" } }))
  },
  {
    id: "RLS-014B",
    run: () => expectDenied(rest("PATCH", `/orders?id=eq.${seed.unassignedOrderId}`, { token: tokens.driver, body: { status: "ASSIGNED" } }))
  },
  {
    id: "RLS-015",
    run: () => expectDenied(rpc("review_qr_payment", tokens.customer, reviewPayload("CONFIRMED")))
  },
  {
    id: "RLS-016",
    run: () => expectDenied(rpc("review_qr_payment", tokens.driver, reviewPayload("CONFIRMED")))
  },
  {
    id: "RLS-016A",
    run: () => expectDenied(rpc("review_qr_payment", tokens.customer, reviewPayload("CONFIRMED")))
  },
  {
    id: "RLS-016B",
    run: () => expectDenied(rpc("review_qr_payment", tokens.customer, reviewPayload("REJECTED", "Customer cannot reject")))
  },
  {
    id: "RLS-016C",
    run: () => expectDenied(rpc("review_qr_payment", tokens.driver, reviewPayload("CONFIRMED")))
  },
  {
    id: "RLS-016D",
    run: () => expectDenied(rpc("review_qr_payment", tokens.driver, reviewPayload("REJECTED", "Driver cannot reject")))
  },
  {
    id: "RLS-017",
    run: () => expectDenied(
      rest("POST", "/order_status_events", {
        token: tokens.customer,
        body: {
          actor_role: "ADMIN",
          actor_user_id: seed.adminUserId,
          new_status: "ASSIGNED",
          order_id: seed.unassignedOrderId
        }
      })
    )
  },
  {
    id: "RLS-018",
    run: () => expectDenied(
      rest("POST", "/order_status_events", {
        token: tokens.driver,
        body: {
          actor_role: "ADMIN",
          actor_user_id: seed.adminUserId,
          new_status: "ASSIGNED",
          order_id: seed.assignedOrderId
        }
      })
    )
  },
  {
    id: "RLS-019",
    run: () => expectDenied(rest("PATCH", `/payment_reviews?id=eq.${seed.paymentReviewId}`, { token: tokens.customer, body: { reviewed_by_user_id: seed.adminUserId } }))
  },
  {
    id: "RLS-020",
    run: () => expectDenied(rest("PATCH", `/payment_reviews?id=eq.${seed.paymentReviewId}`, { token: tokens.driver, body: { reviewed_by_user_id: seed.adminUserId } }))
  },
  {
    id: "RLS-021",
    run: () => expectDenied(rest("DELETE", `/assignments?id=eq.${seed.activeAssignmentId}`, { token: tokens.customer }))
  },
  {
    id: "RLS-022",
    run: () => expectDenied(rest("DELETE", `/order_status_events?id=eq.${seed.statusEventId}`, { token: tokens.driver }))
  },
  {
    id: "RLS-023",
    run: () => expectDenied(rest("DELETE", `/payment_reviews?id=eq.${seed.paymentReviewId}`, { token: tokens.admin }))
  }
];

const results = [];
for (const testCase of cases) {
  try {
    results.push({ id: testCase.id, ...(await testCase.run()) });
  } catch (error) {
    results.push({ id: testCase.id, status: "FAIL", note: error instanceof Error ? error.message : "Unexpected error" });
  }
}

console.log(`Local Supabase URL: ${supabaseUrl}`);
console.log(`Admin visible orders: ${adminOrders.body.length}; customer visible orders: ${customerOrders.body.length}; driver visible orders: ${driverOrders.body.length}`);
console.log(`Other-driver validation assignment: ${otherDriverAssignment.assignmentId}`);
for (const result of results) {
  console.log(`${result.id}: ${result.status} - ${result.note}`);
}

const failures = results.filter((result) => result.status === "FAIL");
if (failures.length > 0) {
  process.exitCode = 1;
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
  if (!response.ok || !body.access_token) {
    throw new Error(`Could not sign in ${email}: ${body.error_description ?? body.msg ?? response.status}`);
  }
  return body.access_token;
}

async function ensureOtherDriverAssignment() {
  const existing = await rest("GET", `/assignments?select=id,order_id,driver_id&driver_id=neq.${seed.driverProfileId}`, { token: tokens.admin });
  if (existing.ok && Array.isArray(existing.body) && existing.body.length > 0) {
    return {
      assignmentId: existing.body[0].id,
      driverId: existing.body[0].driver_id,
      orderId: existing.body[0].order_id
    };
  }

  const suffix = Date.now();
  const signUpResponse = await fetch(`${supabaseUrl}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      email: `rls-alt-driver-${suffix}@example.test`,
      password: "123456"
    })
  });
  const signUpBody = await signUpResponse.json();
  if (!signUpResponse.ok || !signUpBody.user?.id) {
    throw new Error(`Could not create alternate driver auth user: ${signUpBody.msg ?? signUpBody.error_description ?? signUpResponse.status}`);
  }

  const appUserId = crypto.randomUUID();
  const driverId = crypto.randomUUID();
  const appUser = await rest("POST", "/app_users", {
    token: tokens.admin,
    body: {
      auth_user_id: signUpBody.user.id,
      display_name: "RLS Alt Driver",
      id: appUserId,
      phone: "+15559990000",
      role: "DRIVER",
      is_active: true
    }
  });
  if (!appUser.ok) {
    throw new Error(`Could not create alternate driver app user: ${errorMessage(appUser) || appUser.status}`);
  }

  const driverProfile = await rest("POST", "/driver_profiles", {
    token: tokens.admin,
    body: {
      availability: "AVAILABLE",
      id: driverId,
      is_active: true,
      user_id: appUserId,
      vehicle_label: "RLS validation truck"
    }
  });
  if (!driverProfile.ok) {
    throw new Error(`Could not create alternate driver profile: ${errorMessage(driverProfile) || driverProfile.status}`);
  }

  const order = await rest("POST", "/orders", {
    token: tokens.customer,
    body: {
      client_request_id: `rls-other-driver-${suffix}`,
      customer_id: seed.customerProfileId,
      destination_address: "RLS destination",
      destination_contact_name: "RLS Receiver",
      destination_contact_phone: "+15559990002",
      pickup_address: "RLS pickup",
      pickup_contact_name: "RLS Sender",
      pickup_contact_phone: "+15559990001",
      schedule_preference: "Now",
      service_type: "DELIVERY"
    }
  });
  if (!order.ok || !Array.isArray(order.body) || !order.body[0]?.id) {
    throw new Error(`Could not create alternate-driver order: ${errorMessage(order) || order.status}`);
  }

  const assigned = await rpc("assign_driver", tokens.admin, {
    p_driver_id: driverId,
    p_expected_version: order.body[0].version,
    p_order_id: order.body[0].id,
    p_reason: "RLS other-driver denial validation"
  });
  if (!assigned.ok) {
    throw new Error(`Could not assign alternate driver: ${errorMessage(assigned) || assigned.status}`);
  }

  const assignment = await rest("GET", `/assignments?select=id,order_id,driver_id&order_id=eq.${order.body[0].id}&driver_id=eq.${driverId}`, { token: tokens.admin });
  if (!assignment.ok || !Array.isArray(assignment.body) || !assignment.body[0]?.id) {
    throw new Error(`Could not load alternate driver assignment: ${errorMessage(assignment) || assignment.status}`);
  }

  return {
    assignmentId: assignment.body[0].id,
    driverId,
    orderId: order.body[0].id
  };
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

async function rpc(name, token, body) {
  return rest("POST", `/rpc/${name}`, { token, body });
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

function assignPayload() {
  return {
    p_driver_id: seed.driverProfileId,
    p_expected_version: unassignedOrder?.version ?? 1,
    p_order_id: seed.unassignedOrderId,
    p_reason: "RLS denial validation"
  };
}

function reviewPayload(decision, reason = null) {
  return {
    p_decision: decision,
    p_expected_version: assignedOrder?.version ?? 1,
    p_order_id: seed.assignedOrderId,
    p_rejection_reason: reason
  };
}

async function expectDenied(promise) {
  const result = await promise;
  if (!result.ok) {
    return pass(errorMessage(result) || `HTTP ${result.status}`);
  }
  if (Array.isArray(result.body) && result.body.length === 0) {
    return pass("request returned zero rows");
  }
  return fail(`request was allowed: ${JSON.stringify(result.body)}`);
}

async function expectNoRows(promise) {
  const result = await promise;
  if (!result.ok) {
    return pass(errorMessage(result) || `HTTP ${result.status}`);
  }
  return isNoRows(result) ? pass("zero rows returned") : fail(`protected rows were visible: ${JSON.stringify(result.body)}`);
}

function isNoRows(result) {
  return result.ok && Array.isArray(result.body) && result.body.length === 0;
}

function requireData(value, reason, callback) {
  return value ? callback() : skip(reason);
}

function errorMessage(result) {
  if (!result.body || typeof result.body !== "object") {
    return "";
  }
  return result.body.message ?? result.body.msg ?? result.body.error_description ?? "";
}

function pass(note) {
  return { status: "PASS", note };
}

function fail(note) {
  return { status: "FAIL", note };
}

function skip(note) {
  return { status: "SKIP", note };
}
