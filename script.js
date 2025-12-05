const canvas = document.getElementById('myCanvas')
const ctx = canvas.getContext('2d')
const drawBtn = document.getElementById('drawBtn')
const animateBtn = document.getElementById('animateBtn')
const stopBtn = document.getElementById('stopBtn')

function initCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#f0f0f0'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    ctx.fillStyle = '#666'
    ctx.font = '16px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('Нажмите "Нарисовать" для отображения фигур', canvas.width/2, canvas.height/2)
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    ctx.fillStyle = 'red'
    ctx.fillRect(50, 50, 100, 80)
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 2
    ctx.strokeRect(50, 50, 100, 80)
    
    ctx.fillStyle = 'blue'
    ctx.beginPath()
    ctx.arc(300, 100, 50, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    
    ctx.fillStyle = 'green'
    ctx.beginPath()
    ctx.moveTo(450, 50)
    ctx.lineTo(400, 150)
    ctx.lineTo(500, 150)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
}

let x = 50
let animationId = null
let isAnimating = false

function animate() {
    if (isAnimating) return
    
    isAnimating = true
    animateBtn.style.display = 'none'
    stopBtn.style.display = 'inline'
    
    function frame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        
        ctx.fillStyle = '#f0f0f0'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        
        ctx.fillStyle = 'purple'
        ctx.fillRect(x, 75, 50, 50)
        
        ctx.strokeStyle = '#000'
        ctx.lineWidth = 2
        ctx.strokeRect(x, 75, 50, 50)
        
        ctx.strokeStyle = '#ccc'
        ctx.setLineDash([5, 5])
        ctx.beginPath()
        ctx.moveTo(0, 100)
        ctx.lineTo(canvas.width, 100)
        ctx.stroke()
        ctx.setLineDash([])
        
        x += 2
        if (x > canvas.width) x = -50
        
        if (isAnimating) {
            animationId = requestAnimationFrame(frame)
        }
    }
    frame()
}

function stopAnimation() {
    isAnimating = false
    if (animationId) {
        cancelAnimationFrame(animationId)
        animationId = null
    }
    animateBtn.style.display = 'inline'
    stopBtn.style.display = 'none'
    draw()
}

const upload = document.getElementById('imageUpload')
const imageCanvas = document.getElementById('imageCanvas')
const imageCtx = imageCanvas.getContext('2d')
const filterBtn = document.getElementById('filterBtn')
const saveBtn = document.getElementById('saveBtn')

let currentImage = null
let originalImageData = null

function initImageCanvas() {
    imageCtx.fillStyle = '#f5f5f5'
    imageCtx.fillRect(0, 0, imageCanvas.width, imageCanvas.height)
    imageCtx.fillStyle = '#999'
    imageCtx.font = '14px Arial'
    imageCtx.textAlign = 'center'
    imageCtx.fillText('Загрузите изображение', imageCanvas.width/2, imageCanvas.height/2)
}

upload.addEventListener('change', function(e) {
    const file = e.target.files[0]
    if (file) {
        const reader = new FileReader()
        reader.onload = function(event) {
            currentImage = new Image()
            currentImage.onload = function() {
                const ratio = Math.min(
                    imageCanvas.width / currentImage.width,
                    imageCanvas.height / currentImage.height
                )
                
                const drawWidth = currentImage.width * ratio
                const drawHeight = currentImage.height * ratio
                const x = (imageCanvas.width - drawWidth) / 2
                const y = (imageCanvas.height - drawHeight) / 2
                
                imageCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height)
                imageCtx.drawImage(currentImage, x, y, drawWidth, drawHeight)
                
                originalImageData = imageCtx.getImageData(0, 0, imageCanvas.width, imageCanvas.height)
            }
            currentImage.src = event.target.result
        }
        reader.readAsDataURL(file)
    }
})

function applyFilter() {
    if (!currentImage || !originalImageData) {
        alert('Сначала загрузите изображение')
        return
    }
    
    const imageData = imageCtx.getImageData(0, 0, imageCanvas.width, imageCanvas.height)
    const data = imageData.data
    
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        
        data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189))
        data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168))
        data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131))
    }
    
    imageCtx.putImageData(imageData, 0, 0)
}

function saveImage() {
    if (!currentImage) {
        alert('Сначала загрузите изображение')
        return
    }
    
    const link = document.createElement('a')
    link.download = 'изображение-' + new Date().getTime() + '.png'
    link.href = imageCanvas.toDataURL('image/png')
    link.click()
}

drawBtn.addEventListener('click', draw)
animateBtn.addEventListener('click', animate)
stopBtn.addEventListener('click', stopAnimation)
filterBtn.addEventListener('click', applyFilter)
saveBtn.addEventListener('click', saveImage)

window.addEventListener('load', function() {
    initCanvas()
    initImageCanvas()
})