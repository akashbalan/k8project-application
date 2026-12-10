import client from './client';

const PAYMENT_PATH = '/payments';

// 1. Initiate the transaction
export const createOrder = async (orderData) => {
  // Matches: POST http://localhost:8080/api/v1/payments/create-order
  const response = await client.post(`${PAYMENT_PATH}/create-order`, orderData);
  return response.data; // Expected: { payment_session_id, order_id }
};

// 2. Manually check the status after payment
export const verifyPayment = async (orderId) => {
  // Matches: POST http://localhost:8080/api/v1/payments/verify-status
  const response = await client.post(`${PAYMENT_PATH}/verify-status`, { 
    order_id: orderId 
  });
  return response.data;
};