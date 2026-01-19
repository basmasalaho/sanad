"use client"

import ellipse1 from "../imgs/Vector (1).svg"
import ellipse2 from "../imgs/Vector (2).svg"
import ellipse3 from "../imgs/Vector (3).svg"

export function LogoAnimation() {
  return (
    <div className="relative flex items-center justify-center">
      <div className="relative h-[400px] w-[400px]">
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            transform: "translate(-50%, -50%) rotate(-30deg) translateX(-60px)",
          }}
        >
          <img src={ellipse1} alt="Ellipse 1" style={{ height: 27.7, width: 27.7 }} />
        </div>

        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 "
          style={{
            transform: "translate(-50%, -50%) rotate(-30deg)",
          }}
        >
          <img src={ellipse2} alt="Ellipse 2" style={{ height: 27.7, width: 27.7 }} />
        </div>

        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            transform: "translate(-50%, -50%) rotate(-30deg) translateX(60px)",
          }}
        >
          <img src={ellipse3} alt="Ellipse 3" style={{ height: 27.7, width: 27.7 }} />
        </div>
      </div>
    </div>
  )
}
