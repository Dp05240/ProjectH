import { useCallback, useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5QrcodeScanner } from 'html5-qrcode'
import { X } from 'lucide-react'
import { Button } from '../../components/ui/Button'

export function QRScanPage(): JSX.Element {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const handleScanSuccess = useCallback((decodedText: string) => {
    try {
      // Extract PLO ID from URL like https://projecth.nimphstudios.com/inspect/[plo_id]
      const url = new URL(decodedText)
      const pathParts = url.pathname.split('/')
      const inspectIndex = pathParts.indexOf('inspect')
      
      if (inspectIndex !== -1 && pathParts[inspectIndex + 1]) {
        const ploId = pathParts[inspectIndex + 1]
        navigate(`/inspect/${ploId}`)
      } else {
        setError('Invalid QR code. This QR code does not contain a valid inspection link.')
      }
    } catch {
      setError('Invalid QR code format. Please scan a valid inspection QR code.')
    }
  }, [navigate])

  const handleScanError = useCallback((errorMessage: string) => {
    // Only log actual errors, not the constant "QR code parse error"
    if (!errorMessage.includes('parse error')) {
      console.error('QR scan error:', errorMessage)
    }
  }, [])

  const initScanner = useCallback(() => {
    if (!containerRef.current || scannerRef.current) return

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      {
        fps: 10,
        qrbox: { width: 240, height: 240 },
        aspectRatio: 1,
        showTorchButtonIfSupported: true,
      },
      false
    )

    scanner.render(handleScanSuccess, handleScanError)
    scannerRef.current = scanner
    setIsScanning(true)
  }, [handleScanSuccess, handleScanError])

  const stopScanner = useCallback(() => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(console.error)
      scannerRef.current = null
    }
    setIsScanning(false)
  }, [])

  useEffect(() => {
    // Check camera permissions first
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(() => {
          initScanner()
        })
        .catch(() => {
          setError('Camera permission denied. Please allow camera access and try again.')
        })
    } else {
      setError('Camera not supported on this device.')
    }

    return () => {
      stopScanner()
    }
  }, [initScanner, stopScanner])

  const handleRetry = () => {
    setError(null)
    initScanner()
  }

  const handleGoBack = () => {
    stopScanner()
    navigate(-1)
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/80 backdrop-blur">
        <h1 className="text-lg font-semibold">QR Scanner</h1>
        <button
          onClick={handleGoBack}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Scanner Container */}
      <div className="flex-1 flex items-center justify-center p-4">
        {error ? (
          <div className="text-center max-w-sm mx-auto">
            <div className="bg-white/10 rounded-lg p-6 mb-4">
              <p className="text-red-400 mb-4">{error}</p>
              <Button
                onClick={handleRetry}
                variant="secondary"
                className="w-full"
              >
                Retry
              </Button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-sm mx-auto">
            <div 
              ref={containerRef}
              id="qr-reader"
              className="relative"
            />
            {isScanning && (
              <p className="text-center mt-4 text-sm text-gray-300">
                Scanning for QR code...
              </p>
            )}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="p-4 bg-black/80 backdrop-blur">
        <p className="text-center text-sm text-gray-300">
          Point your camera at the QR code on the work order to start the inspection
        </p>
      </div>
    </div>
  )
}