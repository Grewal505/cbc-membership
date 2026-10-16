export default function NotFound() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#031a11] px-6 text-center text-[#e9fff5]">
            <div className="max-w-sm">
                <p className="font-mono text-sm text-[#7dffc4]">$ cbc open this-page</p>
                <h1 className="mt-4 text-7xl font-black tracking-tight">404</h1>
                <p className="mt-2 text-lg font-semibold">Page not found</p>
                <p className="mt-2 text-sm text-[#e9fff5]/70">
                    This link doesn&apos;t lead anywhere. Check the address, or head back
                    to the CBC site.
                </p>
                <a
                    href="https://cyberbuffet.in"
                    className="mt-6 inline-block rounded border-2 border-[#7dffc4] px-4 py-2 text-sm font-medium text-[#7dffc4]"
                >
                    Go to cyberbuffet.in
                </a>
            </div>
        </main>
    );
}