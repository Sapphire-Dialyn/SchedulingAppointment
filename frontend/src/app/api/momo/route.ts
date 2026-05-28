import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  const { amount, orderId, orderInfo, appointmentId } = await req.json();

  if (!appointmentId || isNaN(+appointmentId)) {
    return NextResponse.json({
      success: false,
      message: 'appointmentId is required and must be a valid number',
    }, { status: 400 });
  }

  const partnerCode = process.env.MOMO_PARTNER_CODE || 'MOMO';
  const accessKey = process.env.MOMO_ACCESS_KEY || 'F8BBA842ECF85';
  const secretKey = process.env.MOMO_SECRET_KEY || 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
  const redirectUrl = process.env.MOMO_REDIRECT_URL || 'http://localhost:4000/payment-success';
  const ipnUrl = process.env.MOMO_IPN_URL || 'http://localhost:4000/api/ipn';

  const requestId = Date.now().toString();
  const requestType = 'captureWallet';
  const extraData = '';

  const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;
  const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

  const body = {
    partnerCode,
    accessKey,
    requestId,
    amount: amount.toString(),
    orderId,
    orderInfo,
    redirectUrl,
    ipnUrl,
    requestType,
    signature,
    extraData,
    lang: 'vi',
  };

  try {
    const momoRes = await fetch('https://test-payment.momo.vn/v2/gateway/api/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const momoData = await momoRes.json();
    console.log('MoMo response:', momoData);

    if (momoData?.payUrl) {
      return NextResponse.json({
        success: true,
        appointmentId,
        payUrl: momoData.payUrl,
      });
    } else {
      return NextResponse.json({
        success: false,
        message: momoData.message || 'Không nhận được payUrl từ MoMo',
      }, { status: 500 });
    }
  } catch (error) {
    console.error('MoMo error:', error);
    const message = error && typeof error === 'object' && 'message' in error 
      ? String(error.message) 
      : 'Lỗi không xác định';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
