import { Link } from "@tanstack/react-router";
import threadsGlyph from "@/assets/threads-glyph.png";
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
              <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-pistachio" /><a href="tel:0889618590">0889 618 590</a></li>
              <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-pistachio" /><a href="mailto:madetobloom.official@gmail.com">madetobloom.official@gmail.com</a></li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-dusty">FOLLOW</p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/80">
              <li>
                <a href="https://www.facebook.com/share/1CutNuTzNT/?mibextid=wwXIfr" target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 link-underline">
                  <Facebook className="h-4 w-4 text-pistachio" /> Facebook
                </a>
              </li>
              <li className="flex items-center gap-3 select-none">
                <Instagram className="h-4 w-4 text-pistachio" /> Instagram
              </li>
              <li className="flex items-center gap-3 select-none">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-pistachio" fill="currentColor" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg> TikTok
              </li>
              <li className="flex items-center gap-3 select-none">
                <img src={threadsGlyph} alt="" className="h-4 w-4 object-contain" /> Threads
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
