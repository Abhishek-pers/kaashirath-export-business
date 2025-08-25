# Quote Workflow Testing Guide

## Complete Two-Instance Testing Setup

This guide will help you test the complete quote request and proforma generation workflow using two browser instances with different user types.

## Prerequisites

- Node.js installed
- Two browser windows/instances
- Understanding of the quote workflow

## Setup Instructions

### Step 1: Start the Development Server

```bash
npm run dev
```

The application will start on `http://localhost:3000`

### Step 2: Prepare Test Users

**Admin User:**
- Email: `admin@kaashirath.com`
- Password: `admin123`
- Role: Admin (can manage quotes and generate proforma)

**Client User:**
- Email: `client@example.com`
- Password: `client123`
- Role: Client (can request quotes)

## Testing Workflow

### Phase 1: Client Requests Quote

**Browser Window 1 - Client Side:**

1. **Login as Client:**
   - Go to `http://localhost:3000/login`
   - Email: `client@example.com`
   - Password: `client123`
   - Click "Login"

2. **Request Custom Quote via Contact Form:**
   - Go to `http://localhost:3000/contact`
   - Fill out the form:
     - Name: John Smith
     - Email: john.smith@globaltextiles.com
     - Phone: +1-555-0123
     - Country: United States
     - Product Interest: Cotton Fabric and Silk Sarees
     - Message: "I need a quote for 500 meters of cotton fabric and 25 silk sarees for export to USA. Please include organic certification and custom packaging."
   - Click "Send Message"
   - ✅ You should see success message with inquiry ID

3. **Alternative: Request Quote via Cart:**
   - Browse products at `http://localhost:3000/products`
   - Add items to cart
   - Go to cart and click "Request Custom Quote"
   - Fill out quote request form
   - Submit quote request

### Phase 2: Admin Receives and Processes Quote

**Browser Window 2 - Admin Side:**

1. **Login as Admin:**
   - Go to `http://localhost:3000/login` (in new browser window/incognito)
   - Email: `admin@kaashirath.com`
   - Password: `admin123`
   - Click "Login"

2. **Access Admin Dashboard:**
   - Go to `http://localhost:3000/admin`
   - You should see dashboard with notifications
   - Note pending quote requests count

3. **Review Quote Requests:**
   - Click "Review Quote Requests" or go to `http://localhost:3000/admin/quotes`
   - You should see the quote request from the client
   - Click on the quote to expand details

4. **Generate Proforma Invoice:**
   - In the quote details, click "Generate Proforma"
   - Review the modal with quote details
   - Click "Generate Proforma"
   - ✅ Status should change to "Processing"

5. **Send Proforma to Client:**
   - After proforma generation, click "Send to Client"
   - ✅ Status should change to "Proforma Sent"
   - Check console logs for simulated email content

### Phase 3: Verify Communication Flow

**Check the Response Flow:**

1. **Admin Console Logs:**
   - Check browser console for email simulation
   - Look for proforma details
   - Verify client notification creation

2. **Quote Status Updates:**
   - Verify quote moves through states:
     - `pending` → `processing` → `proforma_sent`
   - Each status change should be visible in admin dashboard

3. **Data Flow Verification:**
   - Quote request includes all client details
   - Export charges are calculated based on:
     - Destination country (USA charges)
     - Product types (textile HSN codes)
     - Shipping preferences
     - Payment methods

## Communication Flow Explained

### How They Respond to Each Other:

```
Client Side                     Server/Database                    Admin Side
──────────                      ──────────────                     ──────────

1. Contact Form Submission  →   Creates inquiry record        →   Notification appears
   /contact (POST)              Generates inquiry ID             in Admin Dashboard

2. Quote Request            →   Creates quote record          →   Quote appears in
   /api/quotes/request          Generates quote ID               /admin/quotes

3.                         ←    Admin generates proforma     ←   Admin clicks "Generate"
                                Quote status: "processing"       /admin/quotes

4.                         ←    Admin sends proforma        ←   Admin clicks "Send"
                                Quote status: "proforma_sent"    API: /admin/quotes/[id]/send-proforma

5. Client gets notification ←   Email notification sent      ←   Proforma email dispatched
   (simulated via console)      with proforma details            Console shows email content
```

### Current Response Mechanism:

**Real-time Updates:** Status changes are immediate within the same session
**Email Notifications:** Currently simulated (logged to console)
**Data Persistence:** In-memory storage (resets on server restart)

## Testing Different Scenarios

### Scenario 1: Textile Export to USA
```javascript
Products: [
  { name: "Cotton Fabric Premium", quantity: 500, hsnCode: "5007" },
  { name: "Silk Saree Traditional", quantity: 25, hsnCode: "6214" }
]
Destination: USA
Payment: Letter of Credit (LC)
Shipping: Sea freight
```

### Scenario 2: Spice Export to Germany
```javascript
Products: [
  { name: "Organic Turmeric Powder", quantity: 1000, hsnCode: "0910" },
  { name: "Black Pepper", quantity: 500, hsnCode: "0904" }
]
Destination: Germany
Payment: TT (Telegraph Transfer)
Shipping: Air freight
```

## Monitoring the Test

### Console Commands for Debugging:

```javascript
// Check current user in browser console
console.log(document.cookie)

// Monitor quote requests (in admin)
fetch('/api/admin/quotes').then(r => r.json()).then(console.log)

// Monitor notifications
fetch('/api/admin/notifications').then(r => r.json()).then(console.log)
```

### Key URLs to Monitor:

- **Client Dashboard:** `http://localhost:3000/dashboard`
- **Admin Dashboard:** `http://localhost:3000/admin`
- **Quote Management:** `http://localhost:3000/admin/quotes`
- **Contact Form:** `http://localhost:3000/contact`
- **Products:** `http://localhost:3000/products`

## Expected Outcomes

✅ **Successful Test Results:**
- Client can submit quote requests
- Admin receives real-time notifications  
- Quote appears in admin dashboard
- Admin can generate proforma
- Admin can send proforma to client
- Status updates reflect in both interfaces
- Export charges calculated correctly
- Email notifications logged to console

❌ **Common Issues:**
- **"Network error":** Contact API might be down
- **"No quotes found":** Ensure client submission completed
- **"Unauthorized":** Check login status and cookies
- **Status not updating:** Refresh admin dashboard

## Production Considerations

In a real production environment:
- **Real Email Service:** Integrate with SendGrid, AWS SES, or similar
- **Database:** Replace in-memory storage with PostgreSQL/MongoDB
- **Real-time Updates:** Use WebSocket or Server-Sent Events
- **File Storage:** Store proforma PDFs in cloud storage
- **Notification System:** Push notifications for mobile apps

## Advanced Testing

### Multi-User Scenarios:
1. Multiple clients requesting quotes simultaneously
2. Admin managing multiple quotes in different stages
3. Quote modifications and revisions
4. Bulk quote processing

### Integration Testing:
1. Export charges calculation accuracy
2. HSN code-specific fee calculation
3. Country-specific duty calculations
4. Payment method fee variations
