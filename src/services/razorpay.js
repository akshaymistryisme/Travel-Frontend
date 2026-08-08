import api from './api';

export const initializeRazorpayPayment = async ({
  amount,
  bookingNumber,
  customerName,
  customerPhone,
  customerEmail,
  description = 'Tour Booking Payment',
  onSuccess,
  onFailure,
}) => {
  try {
    // 1. Create Razorpay Order on Backend
    const orderRes = await api.post('/payments/create-razorpay-order', {
      amount,
      bookingNumber,
    });

    if (!orderRes.success || !orderRes.order) {
      throw new Error(orderRes.message || 'Failed to initialize Razorpay order on backend');
    }

    const { order, keyId } = orderRes;

    // 2. Configure Razorpay Options
    const options = {
      key: keyId || 'rzp_test_TMvXO4sAZkPc7F',
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'Travelia Operations',
      description,
      order_id: order.id,
      prefill: {
        name: customerName || 'Customer',
        contact: customerPhone || '',
        email: customerEmail || '',
      },
      theme: {
        color: '#2563eb',
      },
      handler: async (response) => {
        try {
          // 3. Verify Payment Signature on Backend
          const verifyRes = await api.post('/payments/verify-razorpay', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            amount,
          });

          if (verifyRes.success) {
            if (onSuccess) onSuccess(verifyRes);
          } else {
            if (onFailure) onFailure(new Error(verifyRes.message || 'Verification failed'));
          }
        } catch (err) {
          if (onFailure) onFailure(err);
        }
      },
      modal: {
        ondismiss: function () {
          console.log('Razorpay modal closed');
        },
      },
    };

    if (!window.Razorpay) {
      throw new Error('Razorpay Checkout SDK is not loaded. Please check your network connection.');
    }

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (error) {
    if (onFailure) onFailure(error);
  }
};
