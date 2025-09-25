// Simple script to update the WELCOME coupon with a lower minimum purchase
fetch('/api/admin/coupons/1', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    minimumPurchase: 20
  }),
  credentials: 'include'
})
.then(response => response.json())
.then(data => console.log('Coupon updated:', data))
.catch(error => console.error('Error updating coupon:', error));