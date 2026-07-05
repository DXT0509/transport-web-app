# UI Flow Contract: Mobile MVP

This contract defines the mock UI flows that must be demonstrable before backend integration.

## Shared Flow Contract

### Role Selection / Sign In Mock

- User can select `CUSTOMER`, `DRIVER`, or `ADMIN` from a mock sign-in or role switcher.
- Selecting a role routes to that role's home screen.
- No real credentials or secrets are required.

Expected outputs:

- Selected role is visible in the app shell.
- Role-specific actions are visible only for the selected role.

## CUSTOMER Flow Contract

### Create Delivery Order

Input fields:

- Service type: delivery
- Pickup address/contact
- Destination address/contact
- Schedule preference
- Notes

Expected outputs:

- Review screen shows all entered values.
- Submitted mock order appears with `SUBMITTED` status.
- Customer order detail shows payment state and driver assignment placeholder.

### Create Passenger Movement Order

Input fields:

- Service type: ride
- Pickup address/contact
- Destination address/contact
- Schedule preference
- Notes

Expected outputs:

- Review screen shows all entered values.
- Submitted mock order appears with `SUBMITTED` status.

## ADMIN Flow Contract

### Assign Driver

Input:

- Admin opens an unassigned submitted order.
- Admin selects an eligible driver from mock driver list.

Expected outputs:

- Order detail shows assigned driver.
- Order state shown as `ASSIGNED`.
- Assignment appears in audit/status history display.

### QR Payment Review

Input:

- Admin opens an order with `PENDING_REVIEW` payment state.
- Admin chooses confirm or reject.

Expected outputs:

- Confirm sets displayed payment state to `CONFIRMED`.
- Reject sets displayed payment state to `REJECTED` and shows rejection reason.
- Non-admin roles do not show payment review controls.

## DRIVER Flow Contract

### Assigned Order Status Update

Input:

- Driver opens an assigned order.
- Driver selects the next allowed status action.

Expected outputs:

- Driver sees a confirmation screen before important status updates.
- Order detail shows the updated status.
- Status history display includes the update.
- Driver cannot see orders assigned to another driver in the main driver list.

## Cross-Role Demo Contract

The mock app must support a manual demonstration with:

- One customer user.
- One admin user.
- One driver user.
- One delivery order.
- One passenger movement order.
- One assigned order.
- One QR payment pending review.
- One completed or in-progress driver workflow.

