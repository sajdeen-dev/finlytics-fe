import { Outlet } from 'react-router-dom'
import Navbar from '../Navbar'

export default function AppLayout() {
  return (
    <div className="flex min-h-dvh w-full min-w-0 items-stretch bg-black text-zinc-100">
      <Navbar />
      <main className="flex min-h-dvh min-h-0 min-w-0 flex-1 flex-col overflow-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  )
}