import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="grain relative overflow-hidden bg-burgundy-deep text-ivory">
      <div className="relative z-10 mx-auto max-w-[1440px] px-6 pb-10 pt-24 md:px-10">
        <div className="grid gap-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="display-lg text-ivory">MADE TO BLOOM</p>
            <p className="eyebrow mt-6 text-dusty">BLOOM YOUR FEELINGS</p>
            <p className="mt-6 max-w-sm text-sm leading-7 text-ivory/70">
              Nơi mỗi món quà hoa lưu giữ một cảm xúc riêng, được chăm chút bằng tay và gửi đi bằng cả trái tim.
            </p>
          </div>

          <div>
            <p className="eyebrow text-dusty">EXPLORE</p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/80">
              <li><Link to="/" className="link-underline">HOME</Link></li>
              <li><Link to="/our-story" className="link-underline">OUR STORY</Link></li>
              <li><Link to="/collection" className="link-underline">COLLECTION</Link></li>
              <li><Link to="/about" className="link-underline">ABOUT US</Link></li>
              <li><Link to="/shop" search={{ line: undefined }} className="link-underline">SHOP NOW</Link></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-dusty">CONTACT</p>
            <ul className="mt-6 space-y-4 text-sm text-ivory/80">
              <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pistachio" />49 Đinh Tiên Hoàng, Tân Định, TP. Hồ Chí Minh</li>
              <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-pistachio" /><a href="tel:0909123456">0909 123 456</a></li>
              <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-pistachio" /><a href="mailto:hello@madetobloom.vn">hello@madetobloom.vn</a></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-dusty">FOLLOW</p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/80">
              <li>
                <a href="https://www.instagram.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 link-underline">
                  <Instagram className="h-4 w-4 text-pistachio" /> Instagram
                </a>
              </li>
              <li>
                <a href="https://www.facebook.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 link-underline">
                  <Facebook className="h-4 w-4 text-pistachio" /> Facebook
                </a>
              </li>
              <li>
                <a href="https://www.tiktok.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 link-underline">
                  <span className="inline-block h-4 w-4 text-center text-[10px] font-semibold leading-4 text-pistachio">♪</span> TikTok
                </a>
              </li>
            </ul>
            <p className="mt-8 text-xs leading-6 text-ivory/50">Giờ mở cửa: 8:00 – 21:00 mỗi ngày</p>
          </div>
        </div>

        <div className="mt-20 flex flex-col justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/50 md:flex-row">
          <p>© {new Date().getFullYear()} MADE TO BLOOM. Bảo lưu mọi quyền.</p>
          <p>Thiết kế với tình yêu dành cho hoa và cảm xúc.</p>
        </div>
      </div>
    </footer>
  );
}
