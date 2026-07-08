import Link from 'next/link'
import { House } from 'lucide-react'

export function Footer() {
  return (
    <footer id="footer" className="w-full bg-white dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 px-6 py-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-black dark:bg-white rounded-lg flex items-center justify-center">
              <House className="text-white dark:text-black w-3.5 h-3.5" />
            </div>
            <span className="text-base font-bold text-black dark:text-white">Roomly</span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-xs">
            The roommate matching platform built around compatibility, not just vacancy.
          </p>
        </div>
        
        <div className="flex flex-col gap-3">
          <p className="text-xs font-bold text-black dark:text-white uppercase tracking-wider">Product</p>
          <Link href="/discover" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">Discovery</Link>
          <Link href="/search" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">Search</Link>
        </div>
        
        <div className="flex flex-col gap-3">
          <p className="text-xs font-bold text-black dark:text-white uppercase tracking-wider">Company</p>
          <Link href="/about" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">About Us</Link>
          <Link href="/contact" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">Contact</Link>
        </div>
        
        <div className="flex flex-col gap-3">
          <p className="text-xs font-bold text-black dark:text-white uppercase tracking-wider">Legal</p>
          <Link href="/privacy" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">Terms of Service</Link>
          <Link href="/faq" className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors">FAQ</Link>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-neutral-100 dark:border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-neutral-400 dark:text-neutral-500">© {new Date().getFullYear()} Roomly. All rights reserved.</p>
        <p className="text-xs text-neutral-400 dark:text-neutral-500">Built for the roommate matching generation.</p>
      </div>
    </footer>
  )
}
