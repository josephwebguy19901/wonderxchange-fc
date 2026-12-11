import { Crest } from "@/components/Crest";

export default function Thanks() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <Crest size={72} />
      <h1 className="mt-4 text-2xl font-bold">You&apos;re registered</h1>
      <p className="mt-2 max-w-sm text-stone-600">Thank you. The coaching staff now have your details. See you at training.</p>
    </main>
  );
}
