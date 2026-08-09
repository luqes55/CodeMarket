export function Footer() {
    return (
      <footer className="border-t bg-background">
        <div className="container mx-auto flex min-h-20 items-center justify-center px-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Stafe Market. Todos los derechos
            reservados.
          </p>
        </div>
      </footer>
    );
  }