"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/context/CartProvider";
import { useCatalog } from "@/context/CatalogProvider";
import { getAcceptingOrders } from "@/lib/catalog-store";
import { resolveCart } from "@/lib/cart";
import { savePendingOrder } from "@/lib/order";
import { rememberCustomerPhones, getRememberedPhones } from "@/lib/customer-memory";
import { fetchDeliveryQuote } from "@/lib/delivery-quote";
import { digitsOnly } from "@/lib/whatsapp";
import type { CustomerDetails } from "@/lib/types";

type FieldName = keyof CustomerDetails;
type Errors = Partial<Record<FieldName, string>>;

const emptyCustomer: CustomerDetails = {
  fullName: "",
  mobile: "",
  whatsapp: "",
  address: "",
  city: "",
  notes: "",
};

function validate(customer: CustomerDetails): Errors {
  const errors: Errors = {};
  if (customer.fullName.trim().length < 3) {
    errors.fullName = "Enter your full name.";
  }
  if (digitsOnly(customer.mobile).length < 10) {
    errors.mobile = "Enter a mobile number with at least 10 digits.";
  }
  if (digitsOnly(customer.whatsapp).length < 10) {
    errors.whatsapp = "Enter a WhatsApp number with at least 10 digits.";
  }
  if (customer.address.trim().length < 8) {
    errors.address = "Enter the complete delivery address.";
  }
  if (customer.city.trim().length < 2) {
    errors.city = "Enter the delivery city.";
  }
  return errors;
}

export function CheckoutForm({
  onPhonesChange,
}: {
  onPhonesChange?: (mobile: string, whatsapp: string) => void;
}) {
  const router = useRouter();
  const { items, clearCart } = useCart();
  useCatalog();
  const acceptingOrders = getAcceptingOrders();
  const [customer, setCustomer] = useState<CustomerDetails>(emptyCustomer);
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const remembered = getRememberedPhones();
    if (remembered.mobile || remembered.whatsapp) {
      setCustomer((current) => ({
        ...current,
        mobile: current.mobile || remembered.mobile,
        whatsapp: current.whatsapp || remembered.whatsapp,
      }));
      onPhonesChange?.(remembered.mobile, remembered.whatsapp);
    }
  }, [onPhonesChange]);

  function update(field: FieldName, value: string) {
    setCustomer((current) => {
      const next = { ...current, [field]: value };
      if (field === "mobile" || field === "whatsapp") {
        onPhonesChange?.(next.mobile, next.whatsapp);
      }
      return next;
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!getAcceptingOrders()) return;
    const nextErrors = validate(customer);
    setErrors(nextErrors);
    setSubmitError("");
    if (Object.keys(nextErrors).length > 0) return;

    const { lines, subtotal } = resolveCart(items);
    if (lines.length === 0) return;
    if (!siteConfig.orderApiUrl) {
      setSubmitError("The order service is not configured yet.");
      return;
    }

    let delivery = 0;
    let total = subtotal;
    try {
      const quote = await fetchDeliveryQuote(
        subtotal,
        customer.mobile,
        customer.whatsapp,
      );
      delivery = quote.delivery;
      total = subtotal + delivery;
    } catch {
      setSubmitError("Could not calculate delivery. Try again in a moment.");
      return;
    }
    const customerDetails = {
      ...customer,
      fullName: customer.fullName.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      notes: customer.notes.trim(),
    };
    const orderItems = lines.map((line) => ({
      productId: line.product.id,
      slug: line.product.slug,
      name: line.product.name,
      brand: line.product.brand,
      size: line.size,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      lineTotal: line.lineTotal,
    }));

    try {
      const response = await fetch(`${siteConfig.orderApiUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: customerDetails,
          items: orderItems,
          subtotal,
          delivery,
          total,
        }),
      });
      const saved = (await response.json().catch(() => null)) as {
        reference?: string;
        createdAt?: string;
        subtotal?: number;
        delivery?: number;
        total?: number;
        error?: string;
      } | null;
      if (!response.ok || !saved?.reference) {
        setSubmitError(saved?.error || "The order could not be saved. Please try again.");
        return;
      }
      savePendingOrder({
        reference: saved.reference,
        createdAt: saved.createdAt || new Date().toISOString(),
        status: "awaiting_payment",
        customer: customerDetails,
        items: orderItems,
        subtotal: saved.subtotal ?? subtotal,
        delivery: saved.delivery ?? delivery,
        total: saved.total ?? total,
      });
      rememberCustomerPhones(customerDetails.mobile, customerDetails.whatsapp);
    } catch {
      setSubmitError("The order could not reach RAHZAR. Check your connection and try again.");
      return;
    }

    clearCart();
    router.push("/checkout/payment");
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field
        id="fullName"
        label="Full name"
        value={customer.fullName}
        error={errors.fullName}
        autoComplete="name"
        onChange={(value) => update("fullName", value)}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="mobile"
          label="Mobile number"
          value={customer.mobile}
          error={errors.mobile}
          autoComplete="tel"
          inputMode="tel"
          onChange={(value) => update("mobile", value)}
        />
        <Field
          id="whatsapp"
          label="WhatsApp number"
          value={customer.whatsapp}
          error={errors.whatsapp}
          autoComplete="tel"
          inputMode="tel"
          onChange={(value) => update("whatsapp", value)}
        />
      </div>
      <label className="block" htmlFor="address">
        <span className="label">Complete delivery address</span>
        <textarea
          id="address"
          value={customer.address}
          onChange={(event) => update("address", event.target.value)}
          rows={4}
          className="field resize-y"
          autoComplete="street-address"
        />
        {errors.address ? <ErrorText>{errors.address}</ErrorText> : null}
      </label>
      <Field
        id="city"
        label="City"
        value={customer.city}
        error={errors.city}
        autoComplete="address-level2"
        onChange={(value) => update("city", value)}
      />
      <label className="block" htmlFor="notes">
        <span className="label">Order notes (optional)</span>
        <textarea
          id="notes"
          value={customer.notes}
          onChange={(event) => update("notes", event.target.value)}
          rows={3}
          className="field resize-y"
        />
      </label>
      <button type="submit" className="btn-gold w-full" disabled={!acceptingOrders}>
        Complete Order
      </button>
      {submitError ? <p className="text-sm text-danger">{submitError}</p> : null}
      <p className="text-xs leading-5 text-ink/50">
        Completing the order does not confirm payment. You will see a thank-you message with the bank account.
      </p>
    </form>
  );
}

function Field({
  id,
  label,
  value,
  error,
  onChange,
  autoComplete,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  inputMode?: "tel" | "text";
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="label">{label}</span>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field"
        autoComplete={autoComplete}
        inputMode={inputMode}
      />
      {error ? <ErrorText>{error}</ErrorText> : null}
    </label>
  );
}

function ErrorText({ children }: { children: string }) {
  return <p className="mt-2 text-xs text-danger">{children}</p>;
}
