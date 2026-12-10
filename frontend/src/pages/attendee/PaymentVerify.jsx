import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { verifyPayment } from '../../api/payment';
import Loading from '../../components/common/Loading';

const PaymentVerify = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order_id');

  useEffect(() => {
    const verify = async () => {
      try {
        // Call your Payment Service verify-status route
        await verifyPayment(orderId);
        alert("Payment Successful! Your tickets are confirmed.");
        navigate('/my-tickets');
      } catch (err) {
        alert("Payment verification failed. Please contact support.");
        navigate('/');
      }
    };

    if (orderId) verify();
  }, [orderId, navigate]);

  return (
    <div className="verify-container">
      <Loading />
      <h2>Verifying your payment, please do not close this window...</h2>
    </div>
  );
};

export default PaymentVerify;