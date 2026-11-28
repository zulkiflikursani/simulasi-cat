from manim import *

# ─── CONFIG ──────────────────────────────────────────────────────
BG        = "#0B1220"
PRIMARY   = "#F5B841"   # amber
SECONDARY = "#3AAFA9"   # teal
TEXT      = "#F4F6FB"
MUTED     = "#9AA5B8"
MONO      = "Menlo"  # available on macOS

# ─── HELPERS ─────────────────────────────────────────────────────
def mono(text, size=36, color=TEXT, weight=NORMAL):
    return Text(text, font=MONO, font_size=size, color=color, weight=weight)

def mono_bold(text, size=36, color=TEXT):
    return mono(text, size, color, BOLD)

def amber(text, size=36, weight=BOLD):
    return mono(text, size, PRIMARY, weight)

def make_underline(mobj, color=PRIMARY, stroke=4):
    line = Line(LEFT, RIGHT, color=color, stroke_width=stroke)
    line.match_width(mobj).next_to(mobj, DOWN, buff=0.12)
    return line

class CountUpNumber(VGroup):
    def __init__(self, target, size=120, color=PRIMARY, **kwargs):
        super().__init__(**kwargs)
        self.tracker = ValueTracker(0)
        self.target = target
        self.num = mono_bold("0", size=size, color=color)
        self.num.add_updater(lambda m: m.set_text(str(int(self.tracker.get_value()))))
        self.add(self.num)

    def animate_count(self, run_time=1.0, rate_func=smooth):
        return self.tracker.animate(run_time=run_time, rate_func=rate_func).set_value(self.target)

def make_brand():
    b = VGroup(
        amber("CAT", weight=BOLD),
        mono(" CPNS", weight=BOLD)
    ).arrange(RIGHT, buff=0)
    b.scale(0.6).to_corner(UL, buff=0.5)
    return b

def make_tag():
    return mono("Cat CPNS — Simulasi Ujian Honesty First", size=20, color=MUTED).to_corner(DL, buff=0.5)

# ─── SCENE 1: REALITA (3.2s) ────────────────────────────────────
class Scene1_Realita(Scene):
    def construct(self):
        self.camera.background_color = BG

        line1 = VGroup(
            mono("Tidak ada aplikasi"),
            amber("yang bisa"),
            mono("janjiin kamu"),
            amber("lolos CPNS"),
        ).arrange(RIGHT, buff=0.12)

        line2 = VGroup(
            mono("Yang bisa kami "),
            amber("janjikan"),
            mono(": latihannya"),
            mono("tidak bohong."),
        ).arrange(RIGHT, buff=0.12)

        # Center in frame
        content = VGroup(line1, line2).arrange(DOWN, buff=0.5, aligned_edge=LEFT)
        content.scale(0.85)
        content.move_to(ORIGIN)

        ul1 = make_underline(line1[1])
        ul2 = make_underline(line2[1])

        brand = make_brand()
        tag = make_tag()

        self.add(brand, tag)
        self.play(AddTextLetterByLetter(line1, time_per_char=0.01), run_time=1.3)
        self.play(Create(ul1), run_time=0.3)
        self.play(AddTextLetterByLetter(line2, time_per_char=0.01), run_time=1.3)
        self.play(Create(ul2), run_time=0.3)
        self.wait(0.1)

        self.add_subcaption("Tidak ada aplikasi yang bisa janjiin kamu lolos CPNS.", duration=1.6)
        self.add_subcaption("Yang bisa kami janjikan: latihannya tidak bohong.", duration=1.6)

        self.play(FadeOut(Group(*self.mobjects)), run_time=0.2)

# ─── SCENE 2: MATERI (4.8s) ─────────────────────────────────────
class Scene2_Materi(Scene):
    def construct(self):
        self.camera.background_color = BG

        title = mono("MATERI", size=26, color=PRIMARY, weight=BOLD)
        header = VGroup(
            mono("Seribu soal "),
            amber("HOTS", weight=BOLD),
            mono(".")
        ).arrange(RIGHT, buff=0.1)

        cards = VGroup()
        labels = ["TWK", "TIU", "TKP"]
        values = [400, 400, 200]
        for val, lbl in zip(values, labels):
            num = CountUpNumber(val, size=80, color=PRIMARY)
            lbl_mob = mono(lbl, size=24, color=MUTED, weight=BOLD)
            lbl_mob.next_to(num, DOWN, buff=0.1)
            bg = RoundedRectangle(
                width=2.2, height=1.8, corner_radius=0.2,
                fill_color="#121B2E", fill_opacity=1,
                stroke_color="#1E2A44", stroke_width=2
            )
            card = VGroup(bg, num, lbl_mob)
            cards.add(card)

        timer_circle = Circle(radius=0.4, color=SECONDARY, stroke_width=4)
        timer_hand = Line(ORIGIN, UP * 0.3, color=PRIMARY, stroke_width=5)
        timer_hand.move_to(timer_circle.get_center())
        timer_group = VGroup(timer_circle, timer_hand)

        bottom = mono("Timer jalan. Waktu habis, terkirim otomatis.", size=24, color=MUTED)

        # Layout: position elements explicitly, cards stay as a unit
        title.next_to(ORIGIN, UP, buff=0)
        title.to_edge(UP, buff=1.0)
        header.next_to(title, DOWN, buff=0.4)
        cards.arrange(RIGHT, buff=0.5)
        cards.next_to(header, DOWN, buff=0.5)
        timer_group.next_to(cards, DOWN, buff=0.5)
        bottom.next_to(timer_group, DOWN, buff=0.4)

        # Center the whole layout
        all_content = VGroup(title, header, cards, timer_group, bottom)
        all_content.scale(0.85)
        all_content.move_to(ORIGIN)

        brand = make_brand()
        tag = make_tag()

        self.add(brand, tag, title, header)

        for i, card in enumerate(cards):
            num = card[1]
            self.play(FadeIn(card[0], shift=UP*0.15), FadeIn(card[2], shift=UP*0.15), run_time=0.25)
            self.play(num.animate_count(run_time=0.6), run_time=0.6)
            if i < 2:
                self.wait(0.08)

        self.play(FadeIn(timer_group), run_time=0.3)
        self.play(Rotate(timer_hand, -TAU, about_point=timer_circle.get_center()), run_time=1.0, rate_func=linear)
        self.play(FadeIn(bottom, shift=UP*0.08), run_time=0.3)

        self.add_subcaption("Seribu soal HOTS.", duration=1.0)
        self.add_subcaption("400 TWK, 400 TIU, 200 TKP.", duration=1.5)
        self.add_subcaption("Timer jalan. Waktu habis, terkirim otomatis.", duration=2.3)

        self.wait(0.2)
        self.play(FadeOut(Group(*self.mobjects)), run_time=0.2)

# ─── SCENE 3: MULAI (3.0s) ──────────────────────────────────────
class Scene3_Mulai(Scene):
    def construct(self):
        self.camera.background_color = BG

        title = mono("MULAI", size=26, color=PRIMARY, weight=BOLD)

        msg = VGroup(
            mono("Trial "),
            amber("10 soal gratis", weight=BOLD),
            mono(".")
        ).arrange(RIGHT, buff=0.12)

        sub = mono("Cek levelmu sekarang, sebelum keluar uang.", size=28, color=MUTED)

        btn_bg = RoundedRectangle(width=4.5, height=0.9, corner_radius=0.45,
            fill_color=PRIMARY, fill_opacity=1, stroke_width=0)
        btn_text = mono_bold("Mulai Trial", size=34, color=BG)
        btn = VGroup(btn_bg, btn_text)

        ring = Circle(radius=0.5, color=SECONDARY, stroke_width=8)
        ring_text = mono("10 / 10", size=30, color=PRIMARY, weight=BOLD).move_to(ring.get_center())
        ring_group = VGroup(ring, ring_text)

        # Layout: position explicitly
        title.to_edge(UP, buff=1.0)
        msg.next_to(title, DOWN, buff=0.5)
        sub.next_to(msg, DOWN, buff=0.3)
        btn.next_to(sub, DOWN, buff=0.6)
        ring_group.next_to(btn, DOWN, buff=0.5)

        all_content = VGroup(title, msg, sub, btn, ring_group)
        all_content.scale(0.85)
        all_content.move_to(ORIGIN)

        brand = make_brand()
        tag = make_tag()

        self.add(brand, tag, title)

        self.play(FadeIn(msg, shift=UP*0.15), run_time=0.4)
        self.play(FadeIn(sub, shift=UP*0.15), run_time=0.3)
        self.play(GrowFromCenter(btn_bg), FadeIn(btn_text), run_time=0.3, rate_func=there_and_back)
        self.play(btn.animate.scale(1.05), run_time=0.1, rate_func=there_and_back)
        self.play(Create(ring), run_time=0.7, rate_func=smooth)
        self.play(FadeIn(ring_text, scale=0.5), run_time=0.2)

        self.add_subcaption("Trial 10 soal gratis.", duration=1.2)
        self.add_subcaption("Cek levelmu sekarang, sebelum keluar uang.", duration=1.8)

        self.wait(0.1)
        self.play(FadeOut(Group(*self.mobjects)), run_time=0.2)

# ─── SCENE 4: AYO (2.5s) ────────────────────────────────────────
class Scene4_Ayo(Scene):
    def construct(self):
        self.camera.background_color = BG

        title = mono("AYO", size=26, color=PRIMARY, weight=BOLD)

        line1 = VGroup(
            mono("Coba "),
            amber("trial gratisnya", weight=BOLD),
            mono(".")
        ).arrange(RIGHT, buff=0.12)

        line2 = mono("Link di bio.", size=32, color=MUTED)

        line3 = VGroup(
            mono("Simpan. "),
            mono("Kirim ke teman satu angkatan.", color=SECONDARY, weight=BOLD)
        ).arrange(RIGHT, buff=0.12)

        logo = VGroup(
            amber("CAT", weight=BOLD).scale(1.8),
            mono(" CPNS", weight=BOLD).scale(1.8)
        ).arrange(RIGHT, buff=0.1)

        share_icon = VGroup(
            Triangle(fill_color=SECONDARY, fill_opacity=1, stroke_width=0).scale(0.3).rotate(-PI/2),
            Rectangle(width=0.07, height=0.4, fill_color=SECONDARY, fill_opacity=1, stroke_width=0)
        ).arrange(DOWN, buff=0).next_to(logo, RIGHT, buff=0.35)

        # Layout: position explicitly
        title.to_edge(UP, buff=1.0)
        line1.next_to(title, DOWN, buff=0.6)
        line2.next_to(line1, DOWN, buff=0.35)
        line3.next_to(line2, DOWN, buff=0.35)
        logo.next_to(line3, DOWN, buff=0.8)
        share_icon.next_to(logo, RIGHT, buff=0.35)

        all_content = VGroup(title, line1, line2, line3, logo, share_icon)
        all_content.scale(0.85)
        all_content.move_to(ORIGIN)

        tag = make_tag()

        self.add(tag, title)

        self.play(FadeIn(line1, shift=UP*0.15), run_time=0.4)
        self.play(FadeIn(line2, shift=UP*0.15), run_time=0.3)
        self.play(FadeIn(line3, shift=UP*0.15), run_time=0.3)

        self.play(FadeIn(logo, scale=0.8), run_time=0.4, rate_func=there_and_back)
        self.play(FadeIn(share_icon, shift=RIGHT*0.15), run_time=0.3)

        self.play(logo.animate.scale(1.06), share_icon.animate.scale(1.06),
                  run_time=0.3, rate_func=there_and_back)

        self.add_subcaption("Coba trial gratisnya.", duration=1.0)
        self.add_subcaption("Link di bio.", duration=0.6)
        self.add_subcaption("Simpan. Kirim ke teman satu angkatan.", duration=1.5)

        self.wait(0.2)
        self.play(FadeOut(Group(*self.mobjects)), run_time=0.2)