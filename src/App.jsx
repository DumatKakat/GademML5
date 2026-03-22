import { useState, useRef, useEffect } from 'react'
import './App.css'
import Webcam from 'react-webcam'
// import * as ml5 from "ml5";

function App() {
  const [count, setCount] = useState(0)

  const webcamRef = useRef(null)
  const canvasRef = useRef(null)

  const handposeRef = useRef(null)

  const trackingTip = useRef([])

  const colorDraw = useRef({ color: '#000000' })

  const allDrawings = useRef([])

  // const [isfingerOpen, setIsFingerOpen] = useState(null)

  const initModel = async () => {
    const handpose = await window.ml5.handPose({ flipHorizontal: false });
    handposeRef.current = handpose;

    if (webcamRef.current !== undefined && webcamRef.current !== null && webcamRef.current.video.readyState === 4) {
      // Задаем размеры для канваса
      const video = webcamRef.current.video
      const videoWidth = webcamRef.current.video.videoWidth;
      const videoHeight = webcamRef.current.video.videoHeight;

      webcamRef.current.video.width = videoWidth;
      webcamRef.current.video.height = videoHeight;

      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;

      canvasRef.current.getContext('2d');
    }

    handpose.detectStart(webcamRef.current.video, getResult)
  }

  const getResult = (result) => {
    drawFingers(result)
    const isFingerOpen = detectIsFingerOpen(result);
    console.log(isFingerOpen);
    // trackingTip.current.push({
    //   color: colorDraw.current.color
    // })
    if (isFingerOpen) {
      const tip = result[0].index_finger_tip
      trackingTip.current[0] = { color: colorDraw.current.color }
      trackingTip.current.push({
        x: tip.x,
        y: tip.y,
      })
      drawLine(trackingTip.current);
    } else {
      if (trackingTip.current.length > 0) {
        allDrawings.current.push([...trackingTip.current]);
        trackingTip.current = [];
      }
    }
    drawAllDrawings(allDrawings)
    console.log(colorDraw.current);
  }

  const drawFingers = (hands) => {
    // Задаем канвас
    const canvas = canvasRef.current.getContext('2d');
    canvas.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    if (hands.length > 0) {
      hands.forEach((hand) => {
        const keypoints = hand.keypoints;
        // Отрисовка точек пальцев
        for (let i = 0; i < keypoints.length; i++) {
          const x = keypoints[i].x;
          const y = keypoints[i].y;
          canvas.beginPath();
          canvas.arc(x, y, 4 /* radius */, 0, 3 * Math.PI);
          canvas.fillStyle = "green";
          canvas.fill();
        }
      });
    }
  }

  const detectIsFingerOpen = (hand) => {
    if (hand != 0 && hand.length > 0) {
      const fingerTip = hand[0].index_finger_tip
      const fingerMcp = hand[0].index_finger_mcp
      return (fingerTip.x + fingerTip.y <= fingerMcp.x + fingerMcp.y)
    }
  }


  const drawLine = (tip) => {
    console.log(tip);

    if (tip.length > 0) {

      const canvas = canvasRef.current.getContext('2d');

      const points = tip

      canvas.beginPath();

      canvas.moveTo(points[0].x, points[0].y)
      canvas.strokeStyle = points[0].color
      canvas.lineWidth = 4
      canvas.lineCap = 'round'
      canvas.lineJoin = 'round'

      for (let i = 0; i < points.length; i++) {
        const x = points[i].x;
        const y = points[i].y;
        canvas.lineTo(x, y)
      }
      canvas.stroke();
    }
  }

  const drawAllDrawings = () => {
    if (allDrawings.current.length > 0) {
      console.log(123);

      allDrawings.current.forEach(drawing => {
        drawLine(drawing)
      })
    }
  }

  const changeColor = (event) => {
    colorDraw.current = { 'color': event.target.value }
  }

  useEffect(() => {
    initModel()
  },);

  return (
    <>
      <div className='flex items-center justify-center w-[640px] h-[480px] mr-auto ml-auto'>
        <Webcam ref={webcamRef} className='absolute mr-auto ml-auto left-0 right-0 w-[640px] h-[480px] z-9' />
        <canvas ref={canvasRef} className='absolute mr-auto ml-auto left-0 right-0 w-[640px] h-[480px] z-9 align-text-center' />
      </div>
      <div className='flex items-center justify-center bg-white rounded-b-md p-2 gap-3'>
        <label>Все рисунки: </label>
        <button className='bg-white border-black border-2 rounded-2xl px-2.5 py-1' onClick={() => { allDrawings.current = [] }}>{allDrawings.length > 0 ? "Очистить" : "Очищено"}</button>
        <label>Цвет:</label>
        <input className='bg-white border-black border-2 rounded-2xl px-2.5' type='color' ref={colorDraw} onChange={changeColor} />
      </div>

    </>
  )
}

export default App
