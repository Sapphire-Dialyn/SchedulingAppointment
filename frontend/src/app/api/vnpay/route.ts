import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { amount, orderId, orderInfo, appointmentId } = body;

    if (!appointmentId || isNaN(+appointmentId)) {
      return NextResponse.json({
        success: false,
        message: 'appointmentId is required and must be a valid number',
      }, { status: 400 });
    }

    // Forward request to backend
    const backendUrl = process.env.NEXT_PUBLIC_URL_SERVER || 'http://localhost:3000';
    
    const response = await fetch(`${backendUrl}/payment/vnpay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1',
      },
      body: JSON.stringify({
        amount,
        orderId,
        orderInfo,
        appointmentId,
        paymentMethod: 'VNPAY',
        paymentStatus: 'PENDING',
      }),
    });

    const data = await response.json();
    console.log('VNPay backend response:', data);

    if (data?.success && data?.paymentUrl) {
      return NextResponse.json({
        success: true,
        appointmentId,
        paymentUrl: data.paymentUrl,
      });
    } else {
      return NextResponse.json({
        success: false,
        message: data.message || 'Không nhận được paymentUrl từ VNPay',
      }, { status: 500 });
    }
  } catch (error: unknown) {
    console.error('VNPay API error:', error);
    const message = error instanceof Error ? error.message : 'Lỗi không xác định';
    return NextResponse.json({ 
      success: false, 
      message 
    }, { status: 500 });
  }
} 