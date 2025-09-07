import { Icons } from "@/components/icons";

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="flex items-center space-x-3">
          <Icons.logo className="h-8 w-8 text-primary" />
          <span className="font-bold text-xl tracking-tight">TeamAssembler</span>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <p className="hidden sm:block text-sm text-muted-foreground">Find and build your A-team.</p>
        </div>
      </div>
    </header>
  );
}
