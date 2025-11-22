import Link from 'next/link'
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
      <h1 className="text-6xl font-bold text-slate-200">404</h1>
      <h2 className="text-2xl font-bold">Page Not Found</h2>
      <p className="text-muted-foreground">The breadcrumbs didn&apos;t lead anywhere.</p>
      <Link href="/">
        <Button>Return Home</Button>
      </Link>
    </div>
  )
}
