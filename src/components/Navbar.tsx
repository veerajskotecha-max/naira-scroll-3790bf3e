import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, Heart, ShoppingBag, Menu, User } from "lucide-react";
import MobileMenu from "./MobileMenu";
import MegaMenu from "./nav/MegaMenu";
import SearchOverlay from "./nav/SearchOverlay";
import NairaWordmark from "./NairaWordmark";
import { routeKeyFor } from "@/lib/routeCode";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { followOut, useBackToClose } from "@/hooks/useBackToClose";
import { customOutfitsLink } from "@/data/navigation";
import { menuLabel, useLook } from "@/lib/look";
import LookStyles from "@/components/look/LookStyles";

interface NavbarProps {
  scrolled: boolean;
}

// The clothing pages keep their header exactly as it was.
const CLOTHING = /^\/(product|products)\/|^\/shop\/indo-western/;
const leaveAsIs = () => {};

/* The two things the site sells, side by side: jewellery and custom outfits. */
const leftLinks: { label: string; to: string; mega?: boolean }[] = [
  { label: "HOME", to: "/" },
  { label: "JEWELLERY", to: "/jewellery", mega: true },
  { label: customOutfitsLink.label.toUpperCase(), to: customOutfitsLink.to },
  { label: "GIFTING", to: "/gifting" },
];

const Navbar = ({ scrolled }: NavbarProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  // The phone's back button closes the menu — see useBackToClose.
  const menu = useBackToClose("nfMenu", mobileOpen, setMobileOpen);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const look = useLook();
  const navigate = useNavigate();
  /* Product pages, where catalogue ads land, keep the flower in the logo
     still: the turning one costs a phone three.js (130 KB) and its frames
     (owner's choice, 27 Oct 2026). */
  const productPage = ["JewelDetailNext", "ProductDetail"].includes(routeKeyFor(location.pathname) ?? "");
  // Search closes on back as well, off the clothing pages.
  const clothing = CLOTHING.test(location.pathname);
  const search = useBackToClose("nfSearch", searchOpen && !clothing, clothing ? leaveAsIs : setSearchOpen);
  const { totalItems, setDrawerOpen } = useCart();
  const { totalItems: wishlistCount, setDrawerOpen: setWishlistOpen } = useWishlist();

  const { user } = useAuth();
  const handleAccount = () => navigate(user ? "/account" : "/auth");


  return (
    <>
      <LookStyles />
      <nav
        className="w-full transition-all duration-300"
        style={{
          backgroundColor: scrolled ? "rgba(244,241,237,0.85)" : "#F4F1ED",
          backdropFilter: scrolled ? "blur(8px)" : "none",
          boxShadow: scrolled ? "0 1px 8px rgba(0,0,0,0.06)" : "none",
          height: "var(--navbar-h)",
        }}
      >
        <div className="h-full max-w-[1400px] mx-auto grid grid-cols-[1fr_auto_1fr] items-center px-3 min-[300px]:px-4 min-[360px]:px-5 lg:px-10">
          {/* Left: hamburger (mobile) / nav links (desktop) */}
          <div className="flex items-center">
            {/* Icon buttons carry a 44px hit area through padding and pull it
                back with a negative margin, so the thumb target grows without
                moving anything on screen. */}
            <button
              className="lg:hidden -m-3 p-3 opacity-70 hover:opacity-100 transition-opacity duration-200"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              aria-controls="nav-menu"
            >
              <Menu size={22} strokeWidth={1.5} />
            </button>
            {/* Search joins the menu on the left below lg. With four icons on the
                right, the right column outgrew the left on a 360px phone: the
                wordmark sat off-centre and ran into the search icon once it
                grew 20%. Three a side keeps it centred with room to breathe. */}
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="lg:hidden -m-3 ml-1 p-3 flex items-center">
              <Search
                size={20}
                strokeWidth={1.5}
                className="cursor-pointer opacity-70 hover:opacity-100 transition-opacity duration-200"
              />
            </button>

            {/* At 1024px the four links fill the left column; a 14px gap keeps
                GIFTING clear of the wordmark, and it opens out as the column grows. */}
            <div className="hidden lg:flex items-center gap-[14px] min-[1120px]:gap-[24px] xl:gap-[34px]">
              {leftLinks.map((link) =>
                link.mega ? (
                  <div key={link.label} className="relative group">
                    <Link
                      to={link.to}
                      className={`nav-link lk-nav font-cormorant text-[13px] lg:text-[14px] font-medium uppercase tracking-[0.12em] whitespace-nowrap transition-opacity duration-200 hover:opacity-80 ${
                        location.pathname.startsWith("/jewellery") || location.pathname.startsWith("/shop") ? "active" : ""
                      }`}
                    >
                      {menuLabel(link.label, look)}
                    </Link>
                    {/* Mega panel is anchored to the viewport, not the trigger,
                        so the four-column grid stays centred on every width. */}
                    <div
                      className="fixed left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-50"
                      style={{ top: "calc(var(--announcement-h) + var(--navbar-h))" }}
                    >
                      <MegaMenu />
                    </div>
                  </div>

                ) : (
                  <Link
                    key={link.label}
                    to={link.to}
                    className={`nav-link lk-nav font-cormorant text-[13px] lg:text-[14px] font-medium uppercase tracking-[0.12em] whitespace-nowrap transition-opacity duration-200 hover:opacity-80 ${
                      location.pathname === link.to ? "active" : ""
                    }`}
                  >
                    {menuLabel(link.label, look)}
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Center logo: the vector wordmark, whose flower-I turns in 3D.
              Below 360px (iPhone SE, small Androids, large system text) the
              full-size mark ran into the account icon, so it steps down, and
              again below 300px (a folded phone). */}
          <Link to="/" className="flex items-center justify-center h-full">
            <NairaWordmark still={productPage} className="w-[72px] min-[300px]:w-[84px] min-[360px]:w-[96px] sm:w-[108px] md:w-[120px] lg:w-[156px] xl:w-[168px]" />
          </Link>

          {/* Right section */}
          <div className="flex items-center justify-end gap-[12px] min-[300px]:gap-[16px] lg:gap-[22px]">
            <Link
              to="/contact"
              className="hidden lg:inline nav-link lk-nav font-cormorant text-[13px] lg:text-[14px] font-medium uppercase tracking-[0.12em] whitespace-nowrap transition-opacity duration-200 hover:opacity-80"
            >
              {menuLabel("CONTACT", look)}
            </Link>
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="hidden lg:flex -m-3 p-3 items-center">
              <Search
                size={20}
                strokeWidth={1.5}
                className="cursor-pointer opacity-70 hover:opacity-100 transition-opacity duration-200"
              />
            </button>
            <button onClick={handleAccount} aria-label={user ? "My account" : "Sign in"} className="-m-3 p-3 flex items-center">
              <User
                size={20}
                strokeWidth={1.5}
                className="cursor-pointer opacity-70 hover:opacity-100 transition-opacity duration-200"
              />
            </button>
            {/* Wishlist icon with dot indicator */}
            <button className="press-scale relative -m-3 p-3" onClick={() => setWishlistOpen(true)} aria-label="Open wishlist">
              <Heart
                size={20}
                strokeWidth={1.5}
                className="cursor-pointer opacity-70 hover:opacity-100 transition-opacity duration-200"
              />
              {wishlistCount > 0 && (
                <span
                  className="absolute top-[10px] right-[10px] w-[7px] h-[7px] rounded-full animate-scale-in"
                  style={{ backgroundColor: "hsl(186 35% 28%)" }}
                />
              )}
            </button>
            <button className="press-scale relative -m-3 p-3" onClick={() => setDrawerOpen(true)} aria-label="Open cart">
              <ShoppingBag
                size={20}
                strokeWidth={1.5}
                className="cursor-pointer opacity-70 hover:opacity-100 transition-opacity duration-200"
              />
              {totalItems > 0 && (
                <span
                  className="absolute top-[4px] right-[4px] w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold leading-none"
                  style={{ borderRadius: '50%', backgroundColor: "hsl(186 35% 28%)", color: "hsl(0 0% 100%)" }}
                >
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <MobileMenu isOpen={mobileOpen} onClose={menu.requestClose} closeThen={menu.closeThen} />
      <SearchOverlay
        open={searchOpen}
        onClose={clothing ? () => setSearchOpen(false) : search.requestClose}
        onFollow={clothing ? undefined : followOut(search.closeThen, navigate)}
      />

    </>
  );
};

export default Navbar;
