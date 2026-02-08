"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const updatePaymentStatus = async () => {
      const sessionId = searchParams.get("session_id");
      if (!sessionId) {
        setError("Missing session ID");
        setLoading(false);
        return;
      }
      try {
        // For demo: fetch session from Stripe, get orderId from metadata
        const res = await fetch(`${BACKEND_URL}/stripe-session/${sessionId}`);
        const data = await res.json();
        if (!data.orderId) throw new Error("Order not found");
        // Update payment status
        const token = localStorage.getItem('token');
        await fetch(`${BACKEND_URL}/orders/${data.orderId}/payment-status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ paymentStatus: 'paid' }),
        });
        setSuccess(true);
      } catch (err) {
        setError("Failed to update payment status");
      } finally {
        setLoading(false);
      }
    };
    updatePaymentStatus();
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card>
        <CardHeader>
          <CardTitle>Payment Success</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <p>Processing payment...</p>}
          {!loading && success && (
            <div className="space-y-4">
              <p className="text-green-600 font-semibold">Your payment was successful!</p>
              <Link href="/orders">
                <Button>View My Orders</Button>
              </Link>
            </div>
          )}
          {!loading && error && (
            <div className="space-y-4">
              <p className="text-red-600 font-semibold">{error}</p>
              <Link href="/">
                <Button>Back to Home</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card>
          <CardHeader>
            <CardTitle>Payment Success</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Loading...</p>
          </CardContent>
        </Card>
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
} 