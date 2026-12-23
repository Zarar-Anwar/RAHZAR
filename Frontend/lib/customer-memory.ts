const PHONE_KEY = "rahzar-customer-phone";
const WHATSAPP_KEY = "rahzar-customer-whatsapp";

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function rememberCustomerPhones(mobile: string, whatsapp: string) {
  if (typeof window === "undefined") return;
  const m = digitsOnly(mobile);
  const w = digitsOnly(whatsapp);
  if (m.length >= 10) localStorage.setItem(PHONE_KEY, m);
  if (w.length >= 10) localStorage.setItem(WHATSAPP_KEY, w);
}

export function getRememberedPhones() {
  if (typeof window === "undefined") return { mobile: "", whatsapp: "" };
  return {
    mobile: localStorage.getItem(PHONE_KEY) || "",
    whatsapp: localStorage.getItem(WHATSAPP_KEY) || "",
  };
}