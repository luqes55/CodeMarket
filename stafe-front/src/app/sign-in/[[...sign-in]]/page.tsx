
import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-8">
      <SignIn
        forceRedirectUrl="/auth/redirect"
        appearance={{
          elements: {
            footerAction: "hidden",
          },
        }}
      />
    </main>
  );
}
