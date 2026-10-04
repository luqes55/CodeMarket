
import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <SignIn
      forceRedirectUrl="/auth/redirect"
      appearance={{
        elements: {
          footerAction: "hidden",
        },
      }}
    />
  );
}
