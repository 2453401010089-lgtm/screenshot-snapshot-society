import { Outlet, createFileRoute } from "@tanstack/react-router";

import { ShopFooter, ShopHeader } from "@/components/shop/ShopChrome";

export const Route = createFileRoute("/shop")({
  component: ShopLayout,
});

function ShopLayout() {
  return (
    <div className="surface-atelier flex min-h-screen flex-col">
      <ShopHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <ShopFooter />
    </div>
  );
}
