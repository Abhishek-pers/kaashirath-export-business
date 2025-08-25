# Test Scenarios for Quote Workflow

## Scenario 1: Textile Export to USA (Complete Flow)

### Client Side Actions:
1. **Login:** `client@example.com` / `client123`
2. **Contact Form Submission:** `/contact`
   ```
   Name: John Smith
   Email: john.smith@globaltextiles.com
   Phone: +1-555-0123
   Country: United States
   Product Interest: Cotton Fabric and Silk Sarees
   Message: Need quote for 500m cotton fabric + 25 silk sarees. 
            Organic certification required. Custom packaging with logo.
   ```

### Admin Side Actions:
1. **Login:** `admin@kaashirath.com` / `admin123`
2. **Navigate:** `/admin/quotes`
3. **Process Quote:**
   - Review quote details
   - Click "Generate Proforma"
   - Click "Send to Client"

### Expected Export Charges Calculation:
```javascript
Products: [
  {
    hsnCode: "5007", // Cotton Fabric
    quantity: 500,
    unitPrice: 450,
    weight: 250 // kg
  },
  {
    hsnCode: "6214", // Silk Saree
    quantity: 25,
    unitPrice: 2500,
    weight: 12.5 // kg
  }
]

Expected Breakdown:
- FOB Value: ₹287,500
- Documentation Fee: ₹2,500
- Customs Clearance (0.5%): ₹1,438
- Forwarding Charges (₹15/kg): ₹3,938
- Packing Charges (₹8/kg): ₹2,100
- Inspection: ₹3,500
- USA Specific Charges:
  - Additional Duty (0.2%): ₹575
  - Certificate Fee: ₹1,200
  - Port Charges: ₹2,500
- HSN Specific Charges:
  - 5007: ₹2,500 (inspection + cert + handling)
  - 6214: ₹2,000
- Banking (LC): ₹8,500
- GST (18%): Service charges × 18%
```

## Scenario 2: Spice Export to Germany

### Client Side Actions:
1. **Login:** `client@example.com` / `client123`
2. **Quote Request:** Via cart or contact form
   ```
   Products: Turmeric Powder (1000kg), Black Pepper (500kg)
   Destination: Germany
   Payment: TT (Telegraph Transfer)
   Shipping: Air freight
   ```

### Expected Export Charges:
```javascript
Products: [
  {
    hsnCode: "0910", // Turmeric
    quantity: 1000,
    unitPrice: 280,
    weight: 1000
  },
  {
    hsnCode: "0904", // Pepper  
    quantity: 500,
    unitPrice: 450,
    weight: 500
  }
]

Germany Specific:
- Additional Duty: 0.25%
- Certificate Fee: ₹1,800
- Port Charges: ₹2,800

Air Freight: ₹85/kg = ₹127,500
```

## Testing Communication Flow

### Step-by-Step Verification:

#### Phase 1: Quote Request
**Client Browser (Port 3000):**
```
1. Login → Dashboard shows "Client Dashboard"
2. Contact form → Submit → Success message with inquiry ID
3. Console log: "Contact form submission: {...}"
```

**Admin Browser (Port 3000 - different window):**
```  
1. Login → Dashboard shows "Admin Dashboard"  
2. Notification appears: "New Quote Request"
3. Quote count increases in dashboard stats
```

#### Phase 2: Quote Processing
**Admin Actions:**
```
1. /admin/quotes → See pending quote
2. Click quote → Expand details
3. "Generate Proforma" → Status: "processing"
4. "Send to Client" → Status: "proforma_sent"
```

**Console Verification:**
```javascript
// Check quote status
fetch('/api/admin/quotes')
  .then(r => r.json())
  .then(quotes => console.log('Quotes:', quotes))

// Check notifications
fetch('/api/admin/notifications')
  .then(r => r.json())
  .then(notifs => console.log('Notifications:', notifs))
```

#### Phase 3: Response Verification
**Expected Console Outputs:**

```javascript
// Client notification creation:
{
  type: 'proforma_received',
  title: 'Proforma Invoice Received', 
  message: 'Your proforma invoice for quote QT-xxx is ready',
  actionUrl: '/client/quotes/QT-xxx'
}

// Email simulation:
{
  to: 'john.smith@globaltextiles.com',
  subject: 'Proforma Invoice - QT-xxx',
  content: 'Dear John Smith, your proforma invoice...'
}
```

## Browser Testing Setup

### Option 1: Same Port, Different Windows
```bash
npm run dev
# Then open:
# Window 1: http://localhost:3000 (Client)
# Window 2: http://localhost:3000 (Admin - incognito/private)
```

### Option 2: Different Ports
```bash
# Terminal 1 (Client)
npm run dev:client
# Opens http://localhost:3001

# Terminal 2 (Admin)  
npm run dev:admin
# Opens http://localhost:3002
```

### Option 3: Automated Testing
```bash
# Run the batch file (Windows)
test-workflow.bat

# Or use npm script
npm run test:workflow
```

## Debugging Common Issues

### Issue: "Network error" on contact form
**Fix:** Check contact API route and Next.js cache
```bash
rm -rf .next
npm run dev
```

### Issue: No quotes appearing in admin
**Check:** 
1. Login status: `console.log(document.cookie)`
2. API response: `fetch('/api/admin/quotes').then(r => r.json()).then(console.log)`
3. Browser network tab for API calls

### Issue: Status not updating
**Fix:** Refresh admin dashboard or check browser network requests

### Issue: Export charges calculation wrong
**Verify:**
1. HSN codes match the configured codes
2. Country name matches exactly (case sensitive)
3. Product weights are provided

## Advanced Testing

### Multi-Browser Scenario:
1. **Chrome:** Client user requesting quotes
2. **Firefox:** Admin user processing quotes  
3. **Edge:** Another client viewing responses

### Mobile Testing:
- Test responsive design on mobile browsers
- Check touch interactions for quote forms
- Verify admin dashboard mobile layout

### Load Testing:
```javascript
// Simulate multiple quote requests
for(let i = 0; i < 5; i++) {
  fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: `Test Client ${i}`,
      email: `test${i}@example.com`,
      message: `Test quote request ${i}`,
      productInterest: 'Textiles'
    })
  })
}
```

## Success Criteria

✅ **Complete Workflow Test Passes When:**
1. Client can login and submit quote request
2. Admin receives notification immediately  
3. Quote appears in admin dashboard with correct details
4. Admin can generate proforma with accurate calculations
5. Admin can send proforma to client
6. Status updates are reflected in real-time
7. Console shows proper email simulation
8. Export charges calculate correctly for different countries/HSN codes
9. All user interactions are responsive and error-free
10. Data persists during the session (until server restart)
