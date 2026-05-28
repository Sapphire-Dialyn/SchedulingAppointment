'use client';

import React from 'react';

type Props = {
  amount: number;
  orderId: string;
  orderInfo: string;
  onSuccess: () => void;
  onError: (error: unknown) => void;
  className?: string;
};

export const MomoPaymentButton: React.FC<Props> = ({
  amount,
  orderId,
  orderInfo,
  onSuccess,
  onError,
  className,
}) => {
  const handlePayment = async () => {
    try {
      const res = await fetch('/api/momo', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ amount, orderId, orderInfo }),
});


      const data = await res.json();
      // MoMo API response received

      if (data?.payUrl) {
        window.location.href = data.payUrl; // mở trang thanh toán MoMo
        onSuccess();
      } else {
        onError(data);
      }
    } catch (err) {
      onError(err);
    }
  };

  return (
    <button
      onClick={handlePayment}
      className={className ?? 'bg-pink-500 text-white px-4 py-2 rounded'}
    >
      Thanh toán MoMo
    </button>
  );
};
