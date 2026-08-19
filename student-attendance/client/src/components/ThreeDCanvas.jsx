import { useEffect, useRef } from "react"
import { useTheme } from "../Context/ThemeContext"

export const ThreeDCanvas = () => {
  const canvasRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    let animationFrameId
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    let mouseX = width / 2
    let mouseY = height / 2
    let targetMouseX = width / 2
    let targetMouseY = height / 2

    const handleMouseMove = (e) => {
      targetMouseX = e.clientX
      targetMouseY = e.clientY
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("resize", handleResize)

    // 3D Particles & Nodes
    const numNodes = Math.min(60, Math.floor(width / 25))
    const nodes = []

    for (let i = 0; i < numNodes; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 800 - 400,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        vz: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 2.5 + 1.5,
        color: i % 3 === 0 ? "#0d9488" : i % 3 === 1 ? "#0284c7" : "#6366f1",
      })
    }

    // Floating 3D Geometric Polyhedrons
    const shapes = [
      { x: width * 0.15, y: height * 0.25, size: 60, rx: 0, ry: 0, rz: 0, speedX: 0.005, speedY: 0.008 },
      { x: width * 0.85, y: height * 0.35, size: 80, rx: 0, ry: 0, rz: 0, speedX: -0.006, speedY: 0.004 },
      { x: width * 0.75, y: height * 0.8, size: 50, rx: 0, ry: 0, rz: 0, speedX: 0.007, speedY: -0.005 },
      { x: width * 0.2, y: height * 0.75, size: 70, rx: 0, ry: 0, rz: 0, speedX: -0.004, speedY: -0.006 },
    ]

    const drawCubeWireframe = (ctx, x, y, size, rx, ry, rz, isDark) => {
      ctx.save()
      ctx.translate(x, y)

      // Simple 3D Cube vertices projection
      const s = size / 2
      const vertices = [
        [-s, -s, -s],
        [s, -s, -s],
        [s, s, -s],
        [-s, s, -s],
        [-s, -s, s],
        [s, -s, s],
        [s, s, s],
        [-s, s, s],
      ]

      const projected = vertices.map(([vx, vy, vz]) => {
        // Rotate X
        let y1 = vy * Math.cos(rx) - vz * Math.sin(rx)
        let z1 = vy * Math.sin(rx) + vz * Math.cos(rx)

        // Rotate Y
        let x2 = vx * Math.cos(ry) + z1 * Math.sin(ry)
        let z2 = -vx * Math.sin(ry) + z1 * Math.cos(ry)

        // Rotate Z
        let x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz)
        let y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz)

        // Perspective
        const perspective = 500 / (500 + z2)
        return [x3 * perspective, y3 * perspective]
      })

      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ]

      ctx.strokeStyle = isDark ? "rgba(20, 184, 166, 0.25)" : "rgba(13, 148, 136, 0.18)"
      ctx.lineWidth = 1.5

      edges.forEach(([i, j]) => {
        ctx.beginPath()
        ctx.moveTo(projected[i][0], projected[i][1])
        ctx.lineTo(projected[j][0], projected[j][1])
        ctx.stroke()
      })

      ctx.restore()
    }

    const render = () => {
      const isDark = theme === "dark" || document.documentElement.classList.contains("dark")

      // Mouse smoothing
      mouseX += (targetMouseX - mouseX) * 0.05
      mouseY += (targetMouseY - mouseY) * 0.05

      ctx.clearRect(0, 0, width, height)

      // Draw background 3D mesh grid effect
      const perspectiveScale = (mouseX / width - 0.5) * 20
      const perspectiveScaleY = (mouseY / height - 0.5) * 20

      // Update & Draw 3D Shapes
      shapes.forEach((shape) => {
        shape.rx += shape.speedX
        shape.ry += shape.speedY
        shape.rz += 0.002
        drawCubeWireframe(
          ctx,
          shape.x + perspectiveScale * 2,
          shape.y + perspectiveScaleY * 2,
          shape.size,
          shape.rx,
          shape.ry,
          shape.rz,
          isDark,
        )
      })

      // Update & Draw 3D Nodes and Constellation Lines
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]

        node.x += node.vx
        node.y += node.vy
        node.z += node.vz

        if (node.x < 0 || node.x > width) node.vx *= -1
        if (node.y < 0 || node.y > height) node.vy *= -1
        if (node.z < -400 || node.z > 400) node.vz *= -1

        // Parallax perspective projection
        const pScale = 500 / (500 + node.z)
        const projX = node.x + (mouseX - width / 2) * 0.03 * pScale
        const projY = node.y + (mouseY - height / 2) * 0.03 * pScale

        ctx.fillStyle = isDark ? node.color : "#0f766e"
        ctx.globalAlpha = isDark ? Math.min(1, Math.max(0.2, (node.z + 400) / 800)) : 0.4
        ctx.beginPath()
        ctx.arc(projX, projY, Math.max(0.5, node.radius * pScale), 0, Math.PI * 2)
        ctx.fill()

        // Connect nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j]
          const dx = node.x - other.x
          const dy = node.y - other.y
          const dz = node.z - other.z
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

          if (dist < 140) {
            const oScale = 500 / (500 + other.z)
            const oProjX = other.x + (mouseX - width / 2) * 0.03 * oScale
            const oProjY = other.y + (mouseY - height / 2) * 0.03 * oScale

            ctx.strokeStyle = isDark ? "rgba(45, 212, 191, 0.15)" : "rgba(15, 118, 110, 0.08)"
            ctx.lineWidth = (1 - dist / 140) * 1.2
            ctx.beginPath()
            ctx.moveTo(projX, projY)
            ctx.lineTo(oProjX, oProjY)
            ctx.stroke()
          }
        }
      }

      ctx.globalAlpha = 1
      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("resize", handleResize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-85 transition-opacity duration-500"
    />
  )
}
