import { Link, useParams } from "react-router-dom";

const PAGES = {
  "shipping-policy": {
    title: "Shipping policy",
    body: [
      "Orders 1-2 business days me process hote hain.",
      "Delivery usually 3-7 business days me hoti hai, location ke hisaab se.",
      "Free delivery Rs 999 se upar ke orders par.",
      "Order ship hone par aapko status My Orders me dikhega.",
    ],
  },
  "return-policy": {
    title: "Returns & refunds",
    body: [
      "Delivery ke 7 din ke andar unused shoes return kar sakte ho (original box ke saath).",
      "Size ya defect ki problem par exchange ya full refund milega.",
      "Refund original payment method me 5-7 business days me aata hai.",
    ],
  },
  "privacy-policy": {
    title: "Privacy policy",
    body: [
      "Hum sirf wahi data lete hain jo order aur account ke liye zaroori hai (naam, email, address, phone).",
      "Aapka password encrypted (hashed) store hota hai, hum use dekh nahi sakte.",
      "Payment details hamare server par store nahi hoti, payment gateway handle karta hai.",
      "Aapka data kisi third party ko bechā nahi jata.",
    ],
  },
  terms: {
    title: "Terms & conditions",
    body: [
      "Website use karke aap in terms ko maante ho.",
      "Product ke prices aur availability bina notice badal sakte hain.",
      "Galat price ya stock error hone par hum order cancel kar sakte hain aur refund denge.",
      "Coupons ki apni validity aur shartein hoti hain.",
    ],
  },
  faq: {
    title: "FAQs",
    body: [
      "Q: Sahi size kaise chunu? A: Product page par size chuno; doubt ho to exchange available hai.",
      "Q: Order cancel kar sakte hain? A: Ship hone se pehle My Orders se cancel kar sakte ho.",
      "Q: Coupon kaise lagaun? A: Checkout par code daalo. Pehle order ke offers alag hote hain.",
      "Q: Payment safe hai? A: Haan, payment secure gateway se hota hai.",
    ],
  },
  contact: {
    title: "Contact us",
    body: [
      "Email: support@shoestore.com",
      "Phone: +91 98765 43210 (Mon-Sat, 10am-6pm)",
      "Address: Pune, Maharashtra, India",
      "Order ke baare me likhte waqt apna order number saath bhejo.",
    ],
  },
};

export default function HelpPage() {
  const { slug } = useParams();
  const page = PAGES[slug];

  if (!page) {
    return (
      <div className="py-10 text-center">
        <p className="mb-3 text-gray-600">Page nahi mila.</p>
        <Link to="/" className="text-indigo-600">Home</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">{page.title}</h1>
      <ul className="space-y-3 text-sm text-gray-700">
        {page.body.map((line, i) => (
          <li key={i} className="rounded-lg border p-3">{line}</li>
        ))}
      </ul>
    </div>
  );
}