import { logout } from "../login/actions";

export default function NoAccess() {
  return (
    <main className="mx-auto max-w-md p-6 text-center">
      <h1 className="text-xl font-bold">No access yet</h1>
      <p className="mt-2 text-stone-600">
        Your login works, but the Technical Director has not given you a role yet. Ask them to set you up.
      </p>
      <form action={logout} className="mt-6">
        <button className="btn-ghost">Log out</button>
      </form>
    </main>
  );
}
