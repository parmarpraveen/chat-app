import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
function Layout({ children,showSidebar = true }) {
  return (
    <div className="min-h-screen">
        <div className="flex">
            {/* sidebar */}
            {showSidebar && <Sidebar />}
            <div className="flex-1 flex flex-col">
                {/* navbar */}
                <Navbar />
                <main className="flex-1 overflow-y-auto">{children}</main>
            </div>

        </div>

    </div>
  )
}

export default Layout