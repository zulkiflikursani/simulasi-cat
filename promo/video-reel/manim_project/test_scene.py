from manim import *
class Test(Scene):
    def construct(self):
        self.camera.background_color = "#0B1220"
        t = Text("HELLO WORLD", font="Menlo", font_size=72, color="#F5B841", weight=BOLD)
        self.add(t)
        self.wait(2)
