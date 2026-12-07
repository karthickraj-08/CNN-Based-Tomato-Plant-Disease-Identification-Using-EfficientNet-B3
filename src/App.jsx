import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  CircleAlert,
  Cloud,
  Code2,
  Cpu,
  Github,
  ImagePlus,
  Leaf,
  Menu,
  Microscope,
  Network,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sprout,
  Upload,
  X,
} from 'lucide-react'

const ProbabilityChart = lazy(() => import('./ProbabilityChart.jsx'))

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim()
const PREDICTION_ENDPOINT = import.meta.env.VITE_PREDICTION_ENDPOINT?.trim()
const UPLOAD_FIELD = import.meta.env.VITE_UPLOAD_FIELD?.trim()
const MODEL_CLASS_ORDER = import.meta.env.VITE_MODEL_CLASS_ORDER?.split('|').map((name) => name.trim()).filter(Boolean) ?? []
const MAX_FILE_BYTES = 10 * 1024 * 1024
const CONFIDENCE_THRESHOLD = 25
const CLASS_COUNT = 5
const CLASS_ORDER_CONFIGURED = MODEL_CLASS_ORDER.length === CLASS_COUNT && new Set(MODEL_CLASS_ORDER).size === CLASS_COUNT
const API_READY = Boolean(API_BASE_URL && PREDICTION_ENDPOINT && UPLOAD_FIELD && CLASS_ORDER_CONFIGURED)

const diseaseClasses = [
  {
    name: 'Tomato Leaf Mold',
    category: 'FUNGAL DISEASE',
    summary: 'A foliage disease that is more likely to develop in humid, poorly ventilated conditions.',
    symptoms: 'Pale green or yellow patches on top; olive-gray, velvety growth beneath leaves.',
    prevention: 'Improve airflow and spacing, water at soil level, and remove infected leaves and debris.',
    art: 'leaf-mold',
  },
  {
    name: 'Tomato Bacterial Spot',
    category: 'BACTERIAL DISEASE',
    summary: 'A bacterial disease that can affect tomato foliage, stems, and fruit.',
    symptoms: 'Small, dark, water-soaked or angular leaf spots, sometimes with yellow halos.',
    prevention: 'Start with healthy seed and transplants, avoid working with wet plants, and clean tools.',
    art: 'bacterial-spot',
  },
  {
    name: 'Tomato Early Blight',
    category: 'FUNGAL DISEASE',
    summary: 'A common leaf-spot disease that often becomes visible first on older, lower foliage.',
    symptoms: 'Brown spots with concentric rings, often surrounded by yellowing tissue.',
    prevention: 'Rotate crops, mulch soil, maintain airflow, and avoid overhead watering.',
    art: 'early-blight',
  },
  {
    name: 'Tomato Late Blight',
    category: 'OOMYCETE DISEASE',
    summary: 'A fast-developing disease favored by cool, wet conditions that can affect leaves and stems.',
    symptoms: 'Irregular, water-soaked dark lesions that expand; pale growth may appear underneath in damp weather.',
    prevention: 'Use healthy transplants, monitor for symptoms in wet weather, and keep foliage as dry as practical.',
    art: 'late-blight',
  },
  {
    name: 'Tomato Healthy Leaf',
    category: 'HEALTHY',
    summary: 'A healthy reference category with foliage showing no obvious disease symptoms.',
    symptoms: 'Even green color and intact leaf tissue, without visible spots, lesions, or unusual growth.',
    prevention: 'Maintain good spacing, consistent watering, clean tools, and regular plant checks.',
    art: 'healthy',
  },
]

const navItems = [
  ['Overview', '#overview'],
  ['Methodology', '#methodology'],
  ['Architecture', '#architecture'],
  ['Classes', '#classes'],
  ['Live demo', '#demo'],
  ['About', '#about'],
]

const methodology = [
  ['01', 'Image dataset', 'Tomato leaf images are organized into the classes supported by the trained model.', ImagePlus],
  ['02', 'Image preprocessing', 'Images are resized to 224 × 224 and pixel values are normalized to the 0–1 range.', ScanLine],
  ['03', 'Data augmentation', 'Training transformations include rotation, zoom, and flipping, following the project pipeline.', RefreshCw],
  ['04', 'Transfer learning', 'Pretrained EfficientNet-B3 features provide a strong starting point for image classification.', Network],
  ['05', 'Fine-tuning', 'The model is adapted to the tomato leaf task after its feature-extraction stage.', Cpu],
  ['06', 'Model prediction', 'The trained CNN produces a probability distribution over five output classes.', BarChart3],
  ['07', 'Guidance', 'The interface presents model results and relevant guidance when the backend contract supplies it.', Sprout],
]

const workflow = [
  ['Upload image', 'JPG, JPEG, or PNG · max 10 MB', Upload],
  ['Validate', 'Client-side file checks', ShieldCheck],
  ['Flask API', 'Configured service endpoint', Cloud],
  ['Preprocess', 'Python image pipeline', ScanLine],
  ['Inference', 'EfficientNet-B3 model', Cpu],
  ['Show results', 'Probabilities and guidance', Activity],
]

const techGroups = [
  { title: 'Frontend', items: ['React', 'JavaScript', 'Vite', 'Tailwind CSS', 'Framer Motion'] },
  { title: 'Backend', items: ['Python', 'Flask', 'REST API'] },
  { title: 'AI / ML', items: ['TensorFlow', 'Keras', 'EfficientNet-B3', 'CNN', 'Transfer learning', 'NumPy', 'Pillow'] },
  { title: 'Deployment', items: ['Vercel', 'Flask-compatible hosting'] },
]

function Reveal({ children, className = '', delay = 0 }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`section-heading${centered ? ' centered' : ''}`}>
      <span className="eyebrow"><span />{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function Brand({ inverse = false }) {
  return (
    <a className={`brand${inverse ? ' brand-inverse' : ''}`} href="#home" aria-label="CNN-Based Tomato Plant Disease Identification Using EfficientNet-B3 home">
      <span className="brand-mark"><Leaf size={19} strokeWidth={2.2} /></span>
      <span className="brand-title">CNN-Based Tomato Plant Disease<br />Identification Using EfficientNet-B3</span>
    </a>
  )
}

function App() {
  const reduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [prediction, setPrediction] = useState(null)
  const [error, setError] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const inputRef = useRef(null)
  const dropRef = useRef(null)

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('')
      return undefined
    }
    const url = URL.createObjectURL(selectedFile)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [selectedFile])

  const clearFile = () => {
    setSelectedFile(null)
    setPrediction(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const acceptFile = (file) => {
    setPrediction(null)
    setError('')
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setSelectedFile(null)
      setError('Choose a JPG, JPEG, or PNG image.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setSelectedFile(null)
      setError('This image is larger than 10 MB. Choose a smaller file.')
      return
    }
    setSelectedFile(file)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    dropRef.current?.classList.remove('drag-over')
    acceptFile(event.dataTransfer.files?.[0])
  }

  const handleAnalyze = async () => {
    setPrediction(null)
    setError('')
    if (!selectedFile) {
      setError('Choose a leaf image before starting analysis.')
      return
    }
    if (!API_READY) {
      setError('AI service is not configured yet. Confirm the model’s exact five-class output order before enabling live analysis.')
      return
    }

    setAnalyzing(true)
    try {
      const body = new FormData()
      body.append(UPLOAD_FIELD, selectedFile)
      const endpoint = `${API_BASE_URL.replace(/\/+$/, '')}/${PREDICTION_ENDPOINT.replace(/^\/+/, '')}`
      const { data } = await axios.post(endpoint, body, {
        headers: { Accept: 'application/json' },
        timeout: 60000,
      })
      const result = normalizePrediction(data)
      setPrediction(result)
    } catch (requestError) {
      if (requestError.response) {
        setError(`The AI service could not process this image (HTTP ${requestError.response.status}).`)
      } else if (requestError.code === 'ECONNABORTED') {
        setError('The analysis took too long. Please try again later.')
      } else if (requestError instanceof Error && !requestError.code) {
        setError(requestError.message)
      } else {
        setError('AI service is currently unavailable. Please try again later.')
      }
    } finally {
      setAnalyzing(false)
    }
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <header className="site-header">
        <div className="nav-shell">
          <Brand />
          <nav className={`desktop-nav${menuOpen ? ' nav-open' : ''}`} aria-label="Main navigation">
            {navItems.map(([label, href]) => (
              <a key={href} href={href} onClick={closeMenu}>{label}</a>
            ))}
            <a className="mobile-demo-link" href="#demo" onClick={closeMenu}>Try AI demo <ArrowRight size={15} /></a>
          </nav>
          <a className="nav-cta" href="#demo">Try AI demo <ArrowUpRight size={15} /></a>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="hero-badge"><span className="status-dot" /> DEEP LEARNING <i /> COMPUTER VISION <i /> AGRICULTURAL AI</div>
              <h1>Detect tomato plant diseases with the <em>power of AI.</em></h1>
              <p className="hero-description">
                An intelligent plant disease identification system powered by Convolutional Neural Networks and EfficientNet-B3, designed to analyze tomato leaf images and provide actionable insights.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#demo">Try live detection <ArrowRight size={17} /></a>
                <a className="button button-quiet" href="#architecture">Explore the technology <ArrowDown size={16} /></a>
              </div>
              <div className="hero-proof">
                <div className="proof-icon"><Microscope size={17} /></div>
                <span><strong>EfficientNet-B3</strong><small>Transfer learning · 5 output classes</small></span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-photo">
                <img
                  src="https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=1200&q=85"
                  alt="Close-up of fresh green tomato leaves"
                  fetchPriority="high"
                />
                <div className="photo-shade" />
                <div className="scan-frame"><span /><span /><span /><span /><div className="scan-line" /></div>
                <div className="photo-caption"><span className="live-pulse" /> VISION ANALYSIS <b>READY</b></div>
              </div>
              <motion.div className="floating-card confidence-card" animate={reduceMotion ? { y: 0 } : { y: [0, -7, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
                <div className="floating-card-icon"><ScanLine size={17} /></div>
                <div><small>MODEL PIPELINE</small><strong>EfficientNet-B3</strong></div>
                <span className="float-check"><Check size={14} /></span>
              </motion.div>
              <motion.div className="floating-card signal-card" animate={reduceMotion ? { y: 0 } : { y: [0, 6, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
                <div className="signal-bars"><i /><i /><i /><i /><i /><i /><i /></div>
                <div><small>IMAGE INPUT</small><strong>224 × 224 px</strong></div>
                <Sparkles className="signal-sparkle" size={16} />
              </motion.div>
              <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
            </div>
          </div>
          <div className="hero-bottom">
            <span>BUILT FOR BETTER PLANT HEALTH</span><span className="hero-bottom-line" /><a href="#overview">Scroll to explore <ChevronDown size={15} /></a>
          </div>
        </section>

        <section className="overview section-pad" id="overview">
          <div className="container">
            <Reveal>
              <SectionHeading
                eyebrow="THE PROJECT"
                title={<>Bringing deep learning<br />into <span className="text-green">agriculture.</span></>}
                description="Plant diseases threaten crop health and productivity. This project explores how computer vision can make early identification more accessible—with a focused, image-based tomato leaf classifier."
              />
            </Reveal>
            <div className="overview-layout">
              <Reveal className="overview-story">
                <span className="mini-label">THE CHALLENGE</span>
                <h3>Spotting the signs shouldn’t depend on being an expert.</h3>
                <p>Manual identification can take time and specialist knowledge. This project applies an image classification model to help surface a potential disease class from a tomato leaf photo.</p>
                <div className="story-divider" />
                <span className="mini-label">THE APPROACH</span>
                <p>A fine-tuned EfficientNet-B3 CNN extracts visual features and returns a probability distribution across the model’s five trained classes.</p>
                <a className="text-link" href="#methodology">See the methodology <ArrowDownRight size={16} /></a>
              </Reveal>
              <div className="feature-grid">
                {[
                  [ScanLine, 'Image classification', 'Analyze a user-provided leaf image with a deep learning pipeline.'],
                  [Network, 'Transfer learning', 'Adapt a pretrained EfficientNet-B3 model for a focused classification task.'],
                  [BarChart3, 'Confidence scores', 'Present class probabilities when the real inference service is connected.'],
                  [Sprout, 'Practical context', 'Pair model outputs with prevention and treatment guidance when verified data is available.'],
                ].map(([Icon, title, text], index) => (
                  <Reveal className="feature-card" delay={index * 0.06} key={title}>
                    <span className="feature-icon"><Icon size={20} /></span>
                    <h4>{title}</h4>
                    <p>{text}</p>
                    <span className="feature-index">0{index + 1}</span>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="objectives section-pad">
          <div className="container objectives-inner">
            <Reveal className="objectives-heading">
              <span className="eyebrow eyebrow-light"><span /> PROJECT INTENT</span>
              <h2>Built to connect<br />research with the field.</h2>
              <p>A final-year AI/ML project combining model development with a thoughtful, usable demonstration.</p>
            </Reveal>
            <div className="objective-list">
              {[
                'Develop a CNN-based plant disease identification system.',
                'Use EfficientNet-B3 transfer learning for tomato leaf images.',
                'Classify images into the model’s five supported output classes.',
                'Present confidence-based predictions and disease context.',
                'Create a responsive web application for live demonstration.',
              ].map((text, index) => (
                <Reveal className="objective-row" delay={index * 0.05} key={text}>
                  <span className="objective-number">0{index + 1}</span><p>{text}</p><Check size={16} />
                </Reveal>
              ))}
            </div>
            <div className="objectives-decoration"><Leaf size={190} strokeWidth={0.55} /></div>
          </div>
        </section>

        <section className="methodology section-pad" id="methodology">
          <div className="container">
            <Reveal>
              <SectionHeading
                eyebrow="AI / ML METHODOLOGY"
                title={<>From leaf image<br />to <span className="text-green">model insight.</span></>}
                description="A practical workflow that follows the project’s training and inference stages, from organized input data through class-probability output."
              />
            </Reveal>
            <div className="method-grid">
              {methodology.map(([number, title, text, Icon], index) => (
                <Reveal className={`method-card${index === methodology.length - 1 ? ' method-card-last' : ''}`} delay={(index % 4) * 0.055} key={number}>
                  <div className="method-top"><span>{number}</span><Icon size={19} /></div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              ))}
            </div>
            <div className="method-footnote"><span className="footnote-line" /> Stages describe the project methodology; class labels and evaluation metrics are not shown until supported by actual model artifacts.</div>
          </div>
        </section>

        <section className="architecture section-pad" id="architecture">
          <div className="container">
            <div className="architecture-heading">
              <Reveal>
                <SectionHeading
                  eyebrow="THE MODEL"
                  title={<>Powered by<br /><span className="text-green">EfficientNet-B3.</span></>}
                  description="A convolutional architecture that balances network depth, width, and input resolution for image classification."
                />
              </Reveal>
              <Reveal className="spec-summary" delay={0.1}>
                <div className="spec-summary-top"><div className="spec-icon"><Cpu size={21} /></div><div><span>MODEL FAMILY</span><strong>EfficientNet-B3</strong></div></div>
                <p>Transfer learning adapts general visual features to the project’s tomato leaf classification task.</p>
                <div className="spec-summary-bottom"><span><i /> CNN IMAGE CLASSIFICATION</span><span>MODEL OVERVIEW</span></div>
              </Reveal>
            </div>
            <div className="architecture-board">
              <div className="arch-board-head"><span>INFERENCE PIPELINE</span><span className="arch-board-tag"><span /> 5-CLASS OUTPUT</span></div>
              <div className="arch-flow">
                {[
                  ['01', 'Input image', '224 × 224', 'input'],
                  ['02', 'Preprocessing', 'Resize · normalize', 'process'],
                  ['03', 'EfficientNet-B3', 'Feature extraction', 'network'],
                  ['04', 'Fine-tuning', 'Task adaptation', 'tune'],
                  ['05', 'Global average pooling', 'Feature vector', 'pool'],
                  ['06', 'Dense + dropout', 'Classification head', 'dense'],
                  ['07', 'Softmax output', '5 class probabilities', 'output'],
                ].map(([number, title, sub, className], index) => (
                  <div className="arch-flow-item" key={number}>
                    <div className={`arch-node ${className}`}>
                      <span className="arch-node-number">{number}</span>
                      <span className="arch-node-icon">{index === 0 ? <ImagePlus size={19} /> : index === 2 ? <Network size={20} /> : index === 6 ? <BarChart3 size={19} /> : <Activity size={18} />}</span>
                      <strong>{title}</strong><small>{sub}</small>
                    </div>
                    {index < 6 && <div className="arch-connector"><span /></div>}
                  </div>
                ))}
              </div>
              <div className="arch-board-foot"><span>Input image</span><span className="arch-foot-dots">····························</span><span>Predicted class + probabilities</span></div>
            </div>
            <div className="spec-strip">
              {[
                ['~12M', 'parameters'],
                ['224 × 224', 'input image'],
                ['8 epochs', 'feature extraction'],
                ['7 epochs', 'fine-tuning'],
                ['25%', 'confidence threshold'],
              ].map(([value, label]) => <div className="spec-item" key={label}><strong>{value}</strong><span>{label}</span></div>)}
            </div>
            <p className="architecture-note"><CircleAlert size={14} /> Training configuration shown from the project specification. Confirm against saved-model metadata and training files when the backend is supplied.</p>
          </div>
        </section>

        <section className="classes section-pad" id="classes">
          <div className="container classes-layout">
            <Reveal>
              <SectionHeading
                eyebrow="CLASSIFICATION"
                title={<>Five requested categories.<br /><span className="text-green">Mapping to verify.</span></>}
                description="Five tomato leaf categories are presented here as requested. They are separate from the trained model mapping until the saved model or backend confirms each class name and output index."
                centered
              />
            </Reveal>
            <Reveal className="class-mapping-warning">
              <span className="callout-symbol"><Network size={19} /></span>
              <div><strong>Model class mapping not yet verified</strong><p>These names and their display order come from the project request. Confirm the trained model’s class-index mapping before connecting live predictions; frontend categories do not add classes to the model.</p></div>
              <span className="mapping-status">VERIFICATION REQUIRED</span>
            </Reveal>
            <div className="disease-grid">
              {diseaseClasses.map((disease, index) => (
                <Reveal className="disease-card" delay={(index % 3) * 0.05} key={disease.name}>
                  <div className="disease-art">
                    <LeafArtwork kind={disease.art} title={disease.name} />
                    <span className="art-index">0{index + 1}</span>
                    <span className="art-caption">ILLUSTRATIVE LEAF ART</span>
                  </div>
                  <div className="disease-card-content">
                    <div className="disease-card-meta"><span className={`category-pill category-${disease.art}`}>{disease.category}</span><span className="disease-index">REQUESTED 0{index + 1}</span></div>
                    <h3>{disease.name}</h3>
                    <p className="disease-summary">{disease.summary}</p>
                    <div className="disease-detail"><span className="detail-label"><ScanLine size={13} /> VISIBLE SYMPTOMS</span><p>{disease.symptoms}</p></div>
                    <div className="disease-detail prevention-detail"><span className="detail-label"><ShieldCheck size={13} /> PREVENTION</span><p>{disease.prevention}</p></div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="demo section-pad" id="demo">
          <div className="container">
            <Reveal>
              <SectionHeading
                eyebrow="INTERACTIVE EXPERIENCE"
                title={<>Experience AI-powered<br /><span className="text-green">disease detection.</span></>}
                description="Upload a tomato leaf image and let the EfficientNet-B3 model analyze it. Live inference activates once the existing Flask API contract is configured."
                centered
              />
            </Reveal>
            <div className="demo-shell">
              <div className="demo-main">
                <div className="demo-main-top"><div><span className="demo-step">01</span><h3>Upload a leaf image</h3></div><span className="secure-tag"><ShieldCheck size={14} /> FILE CHECKS ON</span></div>
                <div
                  className={`drop-zone${previewUrl ? ' has-preview' : ''}`}
                  ref={dropRef}
                  onDragOver={(event) => { event.preventDefault(); dropRef.current?.classList.add('drag-over') }}
                  onDragLeave={() => dropRef.current?.classList.remove('drag-over')}
                  onDrop={handleDrop}
                  onClick={() => !previewUrl && inputRef.current?.click()}
                  onKeyDown={(event) => { if (!previewUrl && (event.key === 'Enter' || event.key === ' ')) inputRef.current?.click() }}
                  role={!previewUrl ? 'button' : undefined}
                  tabIndex={!previewUrl ? 0 : undefined}
                  aria-label={!previewUrl ? 'Choose or drop a tomato leaf image' : undefined}
                >
                  <input
                    ref={inputRef}
                    className="file-input"
                    type="file"
                    accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                    onChange={(event) => acceptFile(event.target.files?.[0])}
                    aria-label="Choose a leaf image"
                  />
                  {previewUrl ? (
                    <div className="image-preview">
                      <img src={previewUrl} alt="Selected leaf image preview" />
                      <div className="preview-meta"><span><Check size={14} /> IMAGE READY</span><strong>{selectedFile.name}</strong><small>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · preview only</small></div>
                      <button className="remove-image" type="button" aria-label="Remove selected image" onClick={(event) => { event.stopPropagation(); clearFile() }}><X size={17} /></button>
                      <button className="replace-image" type="button" onClick={(event) => { event.stopPropagation(); inputRef.current?.click() }}>Replace image</button>
                    </div>
                  ) : (
                    <div className="upload-prompt">
                      <div className="upload-icon"><ImagePlus size={24} /></div>
                      <strong>Drop your leaf image here</strong>
                      <span>or <u>browse files</u> from your device</span>
                      <small>JPG · JPEG · PNG <i /> MAX 10 MB</small>
                    </div>
                  )}
                </div>
                <div className="demo-actions">
                  <button className="button button-primary analyze-button" type="button" onClick={handleAnalyze} disabled={analyzing || !selectedFile}>
                    {analyzing ? <><span className="spinner" /> Analyzing image…</> : <>Analyze image <ArrowRight size={17} /></>}
                  </button>
                  {selectedFile && <button className="text-button" type="button" onClick={clearFile}>Clear image</button>}
                </div>
                {error && <div className={`demo-alert${!API_READY && selectedFile ? ' alert-config' : ''}`} role="alert"><CircleAlert size={17} /><span>{error}</span></div>}
                {prediction && <PredictionResult prediction={prediction} previewUrl={previewUrl} onReset={clearFile} />}
                <div className="demo-privacy"><ShieldCheck size={15} /><span>Images are sent to the configured API only when you choose Analyze.</span></div>
              </div>
              <aside className="demo-aside">
                <div className={`service-status${API_READY ? ' service-ready' : ''}`}><span className="service-indicator" /><span>{API_READY ? 'API CONFIGURED' : 'API NOT CONFIGURED'}</span><span className="service-status-end">{API_READY ? 'READY' : 'SETUP NEEDED'}</span></div>
                <div className="aside-model"><div className="aside-model-icon"><Cpu size={19} /></div><span>MODEL<br /><strong>EfficientNet-B3</strong></span></div>
                <div className="aside-rule" />
                <span className="aside-label">WHAT YOU’LL SEE</span>
                <ul className="result-list">
                  {['Predicted disease class', 'Confidence percentage', 'All five class probabilities', 'Disease-specific recommendations'].map((item) => <li key={item}><span><Check size={13} /></span>{item}</li>)}
                </ul>
                {!API_READY && <div className="config-note"><CircleAlert size={16} /><p>Prediction is disabled until the Flask contract and exact five-class model output order are confirmed.</p></div>}
                <div className="aside-model-label"><span className="tiny-leaf"><Leaf size={13} /></span> POWERED BY DEEP LEARNING</div>
              </aside>
            </div>
            <p className="demo-disclaimer">Model output is informational and is not a substitute for expert agricultural diagnosis.</p>
          </div>
        </section>

        <section className="workflow section-pad">
          <div className="container">
            <Reveal>
              <SectionHeading
                eyebrow="SYSTEM WORKFLOW"
                title={<>A clear path from<br /><span className="text-green">upload to insight.</span></>}
                description="The complete request flow is designed around the existing model service—no predictions are simulated in the frontend."
              />
            </Reveal>
            <div className="workflow-track">
              {workflow.map(([title, text, Icon], index) => (
                <Reveal className="workflow-card" delay={index * 0.05} key={title}>
                  <div className="workflow-card-top"><span>0{index + 1}</span><Icon size={19} /></div><h3>{title}</h3><p>{text}</p>
                  {index < workflow.length - 1 && <ArrowRight className="workflow-arrow" size={16} />}
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="technology section-pad">
          <div className="container">
            <div className="technology-heading">
              <Reveal><SectionHeading eyebrow="TECHNOLOGY" title={<>The tools behind<br /><span className="text-green">the intelligence.</span></>} description="A full-stack foundation connecting a responsive React experience to a Python deep learning service." /></Reveal>
              <Reveal className="technology-emblem"><Code2 size={26} /><span>FULL-STACK<br />AI PROJECT</span></Reveal>
            </div>
            <div className="tech-groups">
              {techGroups.map((group, index) => (
                <Reveal className="tech-group" delay={index * 0.06} key={group.title}>
                  <div className="tech-group-head"><span className="tech-bullet" />{group.title}<span className="tech-group-number">0{index + 1}</span></div>
                  <div className="tech-pills">{group.items.map((item) => <span className="tech-pill" key={item}>{item}</span>)}</div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="training section-pad">
          <div className="container training-layout">
            <Reveal>
              <SectionHeading eyebrow="MODEL DEVELOPMENT" title={<>Careful training.<br /><span className="text-green">Honest reporting.</span></>} description="The project applies transfer learning and fine-tuning, with training controls intended to support stable model development." />
              <p className="training-explainer">Transfer learning reuses useful visual features from a pretrained network, reducing the need to learn every representation from scratch. Fine-tuning then adapts those features to the tomato leaf dataset.</p>
            </Reveal>
            <Reveal className="training-panel" delay={0.1}>
              <div className="training-panel-top"><span>TRAINING CONFIGURATION</span><span className="training-tag">PROJECT SPEC</span></div>
              <div className="training-list">
                {[
                  ['Feature extraction', '8 epochs'],
                  ['Fine-tuning', '7 epochs'],
                  ['Image size', '224 × 224'],
                  ['Regularization callbacks', 'EarlyStopping · ReduceLROnPlateau'],
                  ['Data pipeline', 'Normalization · augmentation'],
                ].map(([label, value]) => <div className="training-row" key={label}><span>{label}</span><strong>{value}</strong></div>)}
              </div>
              <div className="no-metrics"><span className="no-metrics-icon"><BarChart3 size={16} /></span><p><strong>No performance metrics displayed.</strong><br />Accuracy and evaluation reports will only appear if verified training artifacts are provided.</p></div>
            </Reveal>
          </div>
        </section>

        <section className="limitations section-pad">
          <div className="container limitation-grid">
            <Reveal className="limitation-card">
              <span className="limitation-kicker"><CircleAlert size={15} /> CURRENT LIMITATIONS</span>
              <h3>Useful insight,<br />with clear boundaries.</h3>
              <ul>
                <li>Designed only for the five classes used in its training data.</li>
                <li>Prediction quality depends on image quality and leaf visibility.</li>
                <li>Visually similar diseases can be difficult to distinguish.</li>
                <li>Model predictions do not replace expert agricultural diagnosis.</li>
              </ul>
            </Reveal>
            <Reveal className="future-card" delay={0.1}>
              <span className="limitation-kicker"><Sparkles size={15} /> FUTURE DIRECTIONS</span>
              <h3>Room to grow<br />beyond the leaf.</h3>
              <div className="future-tags">
                {['Grad-CAM explainability', 'More disease classes', 'Additional plant species', 'Multilingual support', 'Mobile application', 'Weather risk analysis', 'Expanded recommendations'].map((item) => <span key={item}>{item}<ArrowUpRight size={12} /></span>)}
              </div>
              <p>These are planned enhancements, not current features.</p>
            </Reveal>
          </div>
        </section>

        <section className="about section-pad" id="about">
          <div className="container about-layout">
            <Reveal>
              <span className="eyebrow"><span /> ABOUT THE PROJECT</span>
              <h2>Applied AI, with<br /><span className="text-green">purpose in mind.</span></h2>
            </Reveal>
            <Reveal className="about-copy" delay={0.1}>
              <p className="about-title">CNN-Based Tomato Plant Disease Identification Using EfficientNet-B3</p>
              <p>This project demonstrates an end-to-end AI/ML workflow: deep learning model development, computer vision inference, and a web application designed to make results accessible.</p>
              <div className="about-points">
                {['AI methodology and transfer learning', 'Model-backed image classification', 'A responsive full-stack demo experience'].map((item) => <span key={item}><Check size={14} />{item}</span>)}
              </div>
              <div className="about-actions">
                <a className="button button-dark" href="https://github.com/karthickraj-08" target="_blank" rel="noreferrer">GitHub profile <Github size={16} /></a>
                <a className="button button-outline" href="https://creative-portfolio-canvas-63.vercel.app/" target="_blank" rel="noreferrer">Portfolio <ArrowUpRight size={16} /></a>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="closing-cta">
          <div className="container closing-inner">
            <div><span className="eyebrow eyebrow-light"><span /> READY TO EXPLORE</span><h2>See what a leaf<br />can tell us.</h2></div>
            <a className="button button-light" href="#demo">Try the AI demo <ArrowUpRight size={16} /></a>
            <div className="closing-leaf"><Leaf size={178} strokeWidth={0.65} /></div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand-col"><Brand inverse /><p>A CNN-based tomato leaf disease identification project, powered by EfficientNet-B3.</p><span className="footer-built"><span /> AI / ML PROJECT SHOWCASE</span></div>
            <div className="footer-links-col"><span className="footer-heading">EXPLORE</span><div className="footer-links">{navItems.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</div></div>
            <div className="footer-links-col"><span className="footer-heading">TECHNOLOGY</span><div className="footer-tech"><span>React · Vite</span><span>Python · Flask</span><span>TensorFlow · Keras</span><span>EfficientNet-B3</span></div></div>
            <div className="footer-links-col footer-connect"><span className="footer-heading">CONNECT</span><a href="https://github.com/karthickraj-08" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} /></a><a href="https://creative-portfolio-canvas-63.vercel.app/" target="_blank" rel="noreferrer">Portfolio <ArrowUpRight size={14} /></a></div>
          </div>
          <div className="footer-bottom"><p>Built as an AI/ML project demonstrating deep learning, computer vision, and full-stack application development.</p><span>© 2026 CNN-Based Tomato Plant Disease Identification Using EfficientNet-B3. All rights reserved.</span></div>
        </div>
      </footer>
    </>
  )
}

function normalizePrediction(data) {
  if (!data || typeof data !== 'object' || typeof data.predicted_class !== 'string' || typeof data.confidence !== 'number' || !Array.isArray(data.probabilities)) {
    throw new Error('The API response does not match the documented prediction contract.')
  }
  if (!CLASS_ORDER_CONFIGURED || !MODEL_CLASS_ORDER.includes(data.predicted_class) || data.probabilities.length !== CLASS_COUNT || data.probabilities.some((item, index) => typeof item.class_name !== 'string' || !Number.isFinite(item.probability) || item.class_name !== MODEL_CLASS_ORDER[index])) {
    throw new Error('The API must return probabilities in the verified five-class model output order.')
  }
  if (!Number.isFinite(data.confidence)) {
    throw new Error('The API returned an invalid confidence value.')
  }
  const confidence = data.confidence <= 1 ? data.confidence * 100 : data.confidence
  const probabilities = data.probabilities.map(({ class_name, probability }) => ({
    class_name,
    probability: probability <= 1 ? probability * 100 : probability,
  }))
  if (confidence < 0 || confidence > 100 || probabilities.some((item) => item.probability < 0 || item.probability > 100)) {
    throw new Error('The API returned a probability outside the valid range.')
  }
  return { predictedClass: data.predicted_class, confidence, probabilities }
}

function LeafArtwork({ kind, title }) {
  const gradientId = `leaf-gradient-${kind}`
  const leafFill = kind === 'healthy' ? '#79a864' : '#76936b'

  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={`Illustrative tomato leaf artwork for ${title}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={leafFill} />
          <stop offset="1" stopColor={kind === 'healthy' ? '#2f6543' : '#3f6949'} />
        </linearGradient>
        <pattern id={`art-grid-${kind}`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M22 0H0V22" fill="none" stroke="#fff" strokeOpacity=".09" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="320" height="180" fill={kind === 'healthy' ? '#e5eee0' : '#e8ede3'} />
      <rect width="320" height="180" fill={`url(#art-grid-${kind})`} />
      <circle cx="266" cy="27" r="44" fill="#fff" fillOpacity=".15" />
      <circle cx="40" cy="154" r="55" fill="#b5c8a9" fillOpacity=".2" />
      <path d="M47 148C78 114 113 69 162 29C204 65 250 95 281 105C249 113 220 119 196 132C160 128 126 143 94 157C76 162 60 157 47 148Z" fill={`url(#${gradientId})`} stroke="#315c3d" strokeOpacity=".36" strokeWidth="1.2" />
      <path d="M55 150C117 123 172 83 260 106" fill="none" stroke="#d4e1b5" strokeOpacity=".85" strokeWidth="2" strokeLinecap="round" />
      <path d="M103 129L96 102M133 111L130 83M163 94L163 66M191 88L207 68M217 98L241 84M106 131L77 128M139 114L111 114M170 100L146 102M195 93L183 77" fill="none" stroke="#d4e1b5" strokeOpacity=".57" strokeWidth="1.2" strokeLinecap="round" />
      {kind === 'leaf-mold' && <>
        <path d="M132 100C139 87 154 82 165 88C174 94 169 105 158 109C147 113 135 111 132 100Z" fill="#d4c985" fillOpacity=".9" />
        <path d="M184 111C190 102 204 100 212 106C218 112 211 119 201 120C192 121 184 118 184 111Z" fill="#c8c083" fillOpacity=".85" />
        {[138,145,151,158,165,190,197,204,211].map((x, i) => <circle key={x} cx={x} cy={118 + (i % 3) * 3} r="1.6" fill="#475e3e" fillOpacity=".68" />)}
      </>}
      {kind === 'bacterial-spot' && [[119,103],[149,88],[176,108],[204,97],[221,109],[159,122],[100,125]].map(([x,y], i) => <g key={i}><circle cx={x} cy={y} r="5.3" fill="#d9c77f" fillOpacity=".88" /><circle cx={x} cy={y} r="2.1" fill="#553f32" /></g>)}
      {kind === 'early-blight' && <>
        <circle cx="140" cy="103" r="15" fill="#896248" fillOpacity=".85" /><circle cx="140" cy="103" r="10" fill="none" stroke="#d7bb79" strokeWidth="2" /><circle cx="140" cy="103" r="5" fill="none" stroke="#574836" strokeWidth="1.5" />
        <circle cx="202" cy="98" r="11" fill="#7e5a43" fillOpacity=".84" /><circle cx="202" cy="98" r="7" fill="none" stroke="#d2b778" strokeWidth="1.6" />
      </>}
      {kind === 'late-blight' && <>
        <path d="M128 95C139 86 151 92 155 100C159 109 149 118 139 118C126 118 121 105 128 95Z" fill="#51443a" fillOpacity=".9" />
        <path d="M183 105C193 94 207 98 210 106C214 115 205 125 194 124C181 123 176 114 183 105Z" fill="#594239" fillOpacity=".88" />
        <path d="M133 97C141 91 150 95 152 101" fill="none" stroke="#dad8b9" strokeWidth="1.4" strokeDasharray="2 2" />
      </>}
      <path d="M60 155C47 162 39 168 31 176" fill="none" stroke="#53714d" strokeWidth="3" strokeLinecap="round" />
      <circle cx="292" cy="150" r="2" fill="#6c8c66" fillOpacity=".5" /><circle cx="278" cy="160" r="1.5" fill="#6c8c66" fillOpacity=".5" />
    </svg>
  )
}

function PredictionResult({ prediction, previewUrl, onReset }) {
  const chartData = prediction.probabilities.map(({ class_name, probability }) => ({
    name: class_name,
    probability: Number(probability.toFixed(1)),
  }))

  return (
    <div className="prediction-result">
      <div className="prediction-head"><span className="result-kicker"><Check size={14} /> ANALYSIS COMPLETE</span><button type="button" className="text-button" onClick={onReset}>Analyze another <RefreshCw size={14} /></button></div>
      <div className="prediction-summary">
        <img src={previewUrl} alt="Analyzed tomato leaf" />
        <div><small>PREDICTED CLASS</small><h4>{prediction.predictedClass}</h4><span>{prediction.confidence.toFixed(1)}% confidence</span></div>
      </div>
      {prediction.confidence < CONFIDENCE_THRESHOLD && <div className="low-confidence"><CircleAlert size={16} /><span>Low confidence: this result is below the {CONFIDENCE_THRESHOLD}% threshold. Consider a clearer image or expert review.</span></div>}
      <div className="chart-heading"><strong>Class probabilities</strong><span>5 CLASSES</span></div>
      <Suspense fallback={<div className="probability-chart chart-loading">Loading probability chart…</div>}>
        <ProbabilityChart data={chartData} />
      </Suspense>
      <p className="guidance-pending"><Sprout size={15} /> Disease guidance will be displayed when verified class information is provided.</p>
    </div>
  )
}

export default App
