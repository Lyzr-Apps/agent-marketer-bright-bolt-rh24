'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { callAIAgent, type AIAgentResponse } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'
import { FiEdit3, FiSearch, FiImage, FiCopy, FiCheck, FiRefreshCw, FiDownload, FiChevronLeft, FiChevronRight, FiClock, FiLoader, FiAlertCircle, FiFileText, FiTrendingUp, FiPenTool, FiSidebar, FiActivity, FiZap } from 'react-icons/fi'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'

// ============================================================
// Constants
// ============================================================
const CONTENT_WRITER_ID = '699f192eccc88fdc86a9f09d'
const SEO_ANALYST_ID = '699f192ed5b1b4a2410259be'
const GRAPHIC_DESIGNER_ID = '699f192f4e9a6132486b7481'

const AGENTS = [
  { id: CONTENT_WRITER_ID, name: 'Content Writer', purpose: 'Generates marketing copy: blog posts, social posts, ad copy, emails, and landing page content' },
  { id: SEO_ANALYST_ID, name: 'SEO Analyst', purpose: 'Performs keyword research and content audits with scoring and recommendations' },
  { id: GRAPHIC_DESIGNER_ID, name: 'Graphic Designer', purpose: 'Creates marketing graphics and visual assets from descriptions' },
]

// ============================================================
// Types
// ============================================================
interface ContentResult {
  title?: string
  content_type?: string
  body?: string
  meta_info?: string
  word_count?: number
  summary?: string
}

interface SEOResult {
  analysis_mode?: string
  overall_score?: number
  keywords?: string
  recommendations?: string
  meta_tags?: string
  competitor_insights?: string
  action_items?: string
}

interface DesignResult {
  image_description?: string
  style_applied?: string
  dimensions?: string
  design_notes?: string
  usage_suggestions?: string
}

interface HistoryItem {
  id: string
  title: string
  type: string
  timestamp: Date
  data: any
  imageUrl?: string
}

// ============================================================
// Sample Data
// ============================================================
const SAMPLE_CONTENT: ContentResult = {
  title: 'The Future of AI-Driven Marketing: 5 Strategies for 2025',
  content_type: 'Blog Post',
  body: '# The Future of AI-Driven Marketing\n\nArtificial intelligence is reshaping how brands connect with audiences. Here are five strategies every marketer should adopt in 2025.\n\n## 1. Hyper-Personalization at Scale\n\nGone are the days of one-size-fits-all messaging. **AI-powered personalization** enables brands to deliver unique experiences to millions of customers simultaneously.\n\n## 2. Predictive Content Creation\n\nLeverage machine learning to predict which content formats and topics will resonate with your target audience before you create them.\n\n## 3. Automated A/B Testing\n\nAI can run thousands of micro-experiments across your campaigns, optimizing headlines, images, and CTAs in real-time.\n\n## 4. Voice Search Optimization\n\nWith voice assistants becoming ubiquitous, optimizing content for conversational queries is no longer optional.\n\n## 5. Ethical AI Practices\n\nTransparency in AI usage builds trust. Always disclose AI-generated content and ensure your algorithms are free from bias.\n\n---\n\n**Ready to transform your marketing strategy?** Start implementing these AI-driven approaches today to stay ahead of the competition.',
  meta_info: '#AIMarketing #DigitalStrategy #MarketingTrends #AI2025 #ContentMarketing\n\nSubject Line Variations:\n- "5 AI Marketing Strategies You Can\'t Ignore in 2025"\n- "Is Your Marketing Strategy AI-Ready?"\n\nCTA Variations:\n- "Download Our Free AI Marketing Playbook"\n- "Schedule a Strategy Session"',
  word_count: 487,
  summary: 'A comprehensive guide to five AI-driven marketing strategies for 2025, covering personalization, predictive content, automated testing, voice search, and ethical AI practices.'
}

const SAMPLE_SEO: SEOResult = {
  analysis_mode: 'Keyword Research',
  overall_score: 78,
  keywords: 'AI marketing (High competition, 12K monthly searches), content automation (Medium, 8K), predictive analytics marketing (Low, 3K), AI-powered personalization (Medium, 5K), marketing AI tools (High, 15K), automated content creation (Medium, 6K)',
  recommendations: '## SEO Recommendations\n\n### High Priority\n- **Optimize title tag** to include primary keyword "AI marketing" within the first 60 characters\n- **Add schema markup** for article and FAQ structured data\n- **Improve internal linking** with 3-5 contextual links to related content\n\n### Medium Priority\n- Include long-tail keyword variations in H2 and H3 headings\n- Add alt text to all images with relevant keywords\n- Create a content cluster around "AI marketing" topic\n\n### Low Priority\n- Optimize page load speed (current: 3.2s, target: <2s)\n- Add breadcrumb navigation for better crawlability\n- Implement lazy loading for below-fold images',
  meta_tags: 'Meta Title: "AI Marketing Strategies 2025: 5 Data-Driven Approaches | YourBrand"\nMeta Description: "Discover 5 AI-powered marketing strategies for 2025. Learn how to leverage personalization, predictive content, and automated testing to boost ROI by 40%."',
  competitor_insights: '## Competitor Analysis\n\n- **HubSpot** ranks #1 for "AI marketing" with a comprehensive 5,000-word guide updated monthly\n- **Salesforce** dominates "marketing automation AI" with case studies and ROI calculators\n- **Content gap opportunity**: None of the top 10 results cover ethical AI practices in depth\n- **Backlink opportunity**: 15 referring domains link to outdated 2023 content that could be replaced',
  action_items: '- [x] Research primary and secondary keywords\n- [ ] Update meta title to include "AI Marketing 2025"\n- [ ] Add structured data markup (Article schema)\n- [ ] Build 5 internal links from existing high-traffic pages\n- [ ] Create FAQ section targeting featured snippet\n- [ ] Optimize images with descriptive alt text\n- [ ] Improve Core Web Vitals (LCP, FID, CLS)\n- [ ] Submit updated sitemap to Google Search Console'
}

const SAMPLE_DESIGN: DesignResult = {
  image_description: 'A vibrant hero banner featuring abstract geometric shapes in sunset orange and warm coral tones, with a bold "AI Marketing" headline overlaid on a gradient background. Modern minimalist composition with floating 3D elements.',
  style_applied: 'Minimalist',
  dimensions: 'Landscape (1920x1080)',
  design_notes: 'Used a warm sunset color palette to evoke energy and innovation. The geometric shapes represent data points and AI neural networks. Typography uses a clean sans-serif font for readability at all sizes.',
  usage_suggestions: 'Perfect for: Website hero banner, LinkedIn article cover, presentation slide background, email header image. Resize to 1200x628 for social media sharing.'
}

// ============================================================
// Markdown Renderer
// ============================================================
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- [x] '))
          return (
            <div key={i} className="flex items-center gap-2 ml-2 text-sm">
              <span className="w-4 h-4 rounded border border-primary bg-primary flex items-center justify-center flex-shrink-0">
                <FiCheck className="w-3 h-3 text-primary-foreground" />
              </span>
              <span className="line-through text-muted-foreground">{formatInline(line.slice(6))}</span>
            </div>
          )
        if (line.startsWith('- [ ] '))
          return (
            <div key={i} className="flex items-center gap-2 ml-2 text-sm">
              <span className="w-4 h-4 rounded border border-border flex-shrink-0" />
              <span>{formatInline(line.slice(6))}</span>
            </div>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-foreground/90">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-foreground/90">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (line.startsWith('---'))
          return <Separator key={i} className="my-3" />
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-foreground/90 leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ============================================================
// Score Gauge Component
// ============================================================
function ScoreGauge({ score }: { score: number }) {
  const clampedScore = Math.max(0, Math.min(100, score ?? 0))
  const circumference = 2 * Math.PI * 54
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference
  const color = clampedScore >= 80 ? 'hsl(142, 71%, 45%)' : clampedScore >= 60 ? 'hsl(24, 95%, 53%)' : 'hsl(0, 84%, 60%)'
  const label = clampedScore >= 80 ? 'Excellent' : clampedScore >= 60 ? 'Good' : 'Needs Work'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
          <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-1000 ease-out" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-foreground">{clampedScore}</span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      <Badge variant="secondary" className="text-xs">{label}</Badge>
    </div>
  )
}

// ============================================================
// Skeleton Loaders
// ============================================================
function ContentSkeleton({ message }: { message: string }) {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-4">
        <FiLoader className="w-5 h-5 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground">{message}</span>
      </div>
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-5 w-1/4" />
      <div className="space-y-3 mt-6">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <div className="space-y-3 mt-6">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  )
}

function ImageSkeleton({ message }: { message: string }) {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-4">
        <FiLoader className="w-5 h-5 text-primary animate-spin" />
        <span className="text-sm text-muted-foreground">{message}</span>
      </div>
      <Skeleton className="w-full aspect-video rounded-xl" />
      <div className="space-y-3 mt-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}

// ============================================================
// History Sidebar Component
// ============================================================
function HistorySidebar({ items, onSelect, isOpen, onToggle }: { items: HistoryItem[]; onSelect: (item: HistoryItem) => void; isOpen: boolean; onToggle: () => void }) {
  return (
    <>
      <button onClick={onToggle} className="absolute top-3 left-3 z-10 p-2 rounded-lg bg-card/80 backdrop-blur-sm border border-border/50 hover:bg-secondary transition-colors" aria-label="Toggle sidebar">
        <FiSidebar className="w-4 h-4 text-muted-foreground" />
      </button>
      {isOpen && (
        <div className="w-64 flex-shrink-0 border-r border-border bg-card/50 backdrop-blur-sm">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FiClock className="w-4 h-4" />
              Recent History
            </h3>
          </div>
          <ScrollArea className="h-[calc(100%-52px)]">
            <div className="p-2 space-y-1">
              {items.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-8 px-4">No generations yet. Create something to see your history here.</p>
              )}
              {items.map((item) => (
                <button key={item.id} onClick={() => onSelect(item)} className="w-full text-left p-3 rounded-lg hover:bg-secondary/50 transition-colors group">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{item.title || 'Untitled'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-[10px] py-0 px-1.5">{item.type}</Badge>
                        <span className="text-[10px] text-muted-foreground">{item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </>
  )
}

// ============================================================
// Inline Error Banner
// ============================================================
function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
      <FiAlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm font-medium text-destructive">Something went wrong</p>
        <p className="text-xs text-destructive/80 mt-1">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="flex-shrink-0">
          <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Retry
        </Button>
      )}
    </div>
  )
}

// ============================================================
// ErrorBoundary
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Helper: parse agent result
// ============================================================
function parseAgentResult(result: AIAgentResponse) {
  let data = result?.response?.result
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { /* keep as string */ }
  }
  return data
}

// ============================================================
// Content Studio Tab
// ============================================================
function ContentStudio({ sampleMode, history, setHistory, activeAgentId, setActiveAgentId }: { sampleMode: boolean; history: HistoryItem[]; setHistory: React.Dispatch<React.SetStateAction<HistoryItem[]>>; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [contentType, setContentType] = useState('Blog Post')
  const [topic, setTopic] = useState('')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState('Professional')
  const [wordCount, setWordCount] = useState([500])
  const [instructions, setInstructions] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ContentResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const displayResult = sampleMode && !result ? SAMPLE_CONTENT : result

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(CONTENT_WRITER_ID)
    const message = `Generate a ${contentType} about "${topic}" for ${audience || 'general audience'}. Tone: ${tone}. Target word count: ${wordCount[0]}. ${instructions ? `Additional instructions: ${instructions}` : ''}`
    try {
      const res = await callAIAgent(message, CONTENT_WRITER_ID)
      setActiveAgentId(null)
      if (res.success) {
        const data = parseAgentResult(res) as ContentResult
        setResult(data)
        setHistory(prev => [{
          id: crypto.randomUUID(),
          title: data?.title || topic,
          type: data?.content_type || contentType,
          timestamp: new Date(),
          data,
        }, ...prev])
      } else {
        setError(res.error || 'Failed to generate content')
      }
    } catch (e: any) {
      setError(e?.message || 'Network error')
      setActiveAgentId(null)
    }
    setLoading(false)
  }, [topic, contentType, audience, tone, wordCount, instructions, setHistory, setActiveAgentId])

  const handleCopy = useCallback(async () => {
    if (!displayResult?.body) return
    const fullText = `${displayResult?.title || ''}\n\n${displayResult.body}\n\n${displayResult?.meta_info || ''}`
    const ok = await copyToClipboard(fullText)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [displayResult])

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setResult(item.data)
  }, [])

  return (
    <div className="flex h-full relative">
      <HistorySidebar items={history} onSelect={handleHistorySelect} isOpen={sidebarOpen} onToggle={() => setSidebarOpen(p => !p)} />
      <div className={cn("flex flex-1 min-h-0", sidebarOpen ? "" : "pl-12")}>
        {/* Brief Form */}
        <div className="w-full md:w-[380px] flex-shrink-0 border-r border-border p-6 overflow-y-auto">
          <h2 className="text-lg font-semibold text-foreground mb-1">Content Brief</h2>
          <p className="text-xs text-muted-foreground mb-5">Fill out the details to generate marketing content.</p>
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Content Type</Label>
              <Select value={contentType} onValueChange={setContentType}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Blog Post">Blog Post</SelectItem>
                  <SelectItem value="Social Post">Social Post</SelectItem>
                  <SelectItem value="Ad Copy">Ad Copy</SelectItem>
                  <SelectItem value="Email">Email</SelectItem>
                  <SelectItem value="Landing Page Copy">Landing Page Copy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Topic *</Label>
              <Input placeholder="e.g. AI-driven marketing strategies for 2025" value={topic} onChange={(e) => setTopic(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Target Audience</Label>
              <Input placeholder="e.g. SaaS marketers, small business owners" value={audience} onChange={(e) => setAudience(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Tone</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Professional">Professional</SelectItem>
                  <SelectItem value="Casual">Casual</SelectItem>
                  <SelectItem value="Bold">Bold</SelectItem>
                  <SelectItem value="Witty">Witty</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Word Count: {wordCount[0]}</Label>
              <Slider min={100} max={3000} step={50} value={wordCount} onValueChange={setWordCount} className="mt-2" />
              <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                <span>100</span>
                <span>3000</span>
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label className="text-xs font-medium">Additional Instructions</Label>
                <span className="text-[10px] text-muted-foreground">{instructions.length}/500</span>
              </div>
              <Textarea placeholder="Any specific requirements, keywords to include, examples to reference..." value={instructions} onChange={(e) => setInstructions(e.target.value.slice(0, 500))} rows={3} />
            </div>
            <Button onClick={handleGenerate} disabled={loading || !topic.trim()} className="w-full mt-2">
              {loading ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : <><FiEdit3 className="w-4 h-4 mr-2" /> Generate Content</>}
            </Button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && <ContentSkeleton message="Crafting your content..." />}
          {error && !loading && <ErrorBanner message={error} onRetry={handleGenerate} />}
          {!loading && !error && !displayResult && (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <FiFileText className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Create</h3>
              <p className="text-sm text-muted-foreground max-w-sm">Fill out the brief on the left to generate your first piece of marketing content.</p>
            </div>
          )}
          {!loading && !error && displayResult && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-foreground leading-tight">{displayResult?.title ?? 'Untitled'}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary">{displayResult?.content_type ?? 'Content'}</Badge>
                    {(displayResult?.word_count ?? 0) > 0 && <Badge variant="outline" className="text-xs">{displayResult.word_count} words</Badge>}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? <><FiCheck className="w-3.5 h-3.5 mr-1.5" /> Copied</> : <><FiCopy className="w-3.5 h-3.5 mr-1.5" /> Copy</>}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading || !topic.trim()}>
                    <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" /> Regenerate
                  </Button>
                </div>
              </div>

              {displayResult?.summary && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardContent className="p-4">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Summary</p>
                    <p className="text-sm text-foreground leading-relaxed">{displayResult.summary}</p>
                  </CardContent>
                </Card>
              )}

              <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                <CardContent className="p-6">
                  {renderMarkdown(displayResult?.body ?? '')}
                </CardContent>
              </Card>

              {displayResult?.meta_info && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Meta Information</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {renderMarkdown(displayResult.meta_info)}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// SEO Analyzer Tab
// ============================================================
function SEOAnalyzer({ sampleMode, history, setHistory, activeAgentId, setActiveAgentId }: { sampleMode: boolean; history: HistoryItem[]; setHistory: React.Dispatch<React.SetStateAction<HistoryItem[]>>; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [analysisMode, setAnalysisMode] = useState<'keyword' | 'audit'>('keyword')
  const [keyword, setKeyword] = useState('')
  const [auditContent, setAuditContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SEOResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const displayResult = sampleMode && !result ? SAMPLE_SEO : result

  const handleAnalyze = useCallback(async () => {
    const input = analysisMode === 'keyword' ? keyword : auditContent
    if (!input.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(SEO_ANALYST_ID)
    const message = analysisMode === 'keyword'
      ? `Perform keyword research for: "${keyword}". Provide keyword suggestions, competition analysis, and content strategy recommendations.`
      : `Perform an SEO content audit on the following content: "${auditContent}". Analyze keyword density, heading structure, meta tags, and provide optimization recommendations.`
    try {
      const res = await callAIAgent(message, SEO_ANALYST_ID)
      setActiveAgentId(null)
      if (res.success) {
        const data = parseAgentResult(res) as SEOResult
        setResult(data)
        setHistory(prev => [{
          id: crypto.randomUUID(),
          title: analysisMode === 'keyword' ? keyword : 'Content Audit',
          type: data?.analysis_mode || (analysisMode === 'keyword' ? 'Keyword Research' : 'Content Audit'),
          timestamp: new Date(),
          data,
        }, ...prev])
      } else {
        setError(res.error || 'Failed to analyze')
      }
    } catch (e: any) {
      setError(e?.message || 'Network error')
      setActiveAgentId(null)
    }
    setLoading(false)
  }, [analysisMode, keyword, auditContent, setHistory, setActiveAgentId])

  const handleCopy = useCallback(async () => {
    if (!displayResult) return
    const text = `SEO Score: ${displayResult?.overall_score ?? 'N/A'}/100\n\nKeywords: ${displayResult?.keywords ?? ''}\n\nRecommendations:\n${displayResult?.recommendations ?? ''}\n\nMeta Tags:\n${displayResult?.meta_tags ?? ''}\n\nCompetitor Insights:\n${displayResult?.competitor_insights ?? ''}\n\nAction Items:\n${displayResult?.action_items ?? ''}`
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [displayResult])

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setResult(item.data)
  }, [])

  const keywordBadges = useMemo(() => {
    if (!displayResult?.keywords) return []
    return displayResult.keywords.split(',').map(k => k.trim()).filter(Boolean)
  }, [displayResult?.keywords])

  return (
    <div className="flex h-full relative">
      <HistorySidebar items={history} onSelect={handleHistorySelect} isOpen={sidebarOpen} onToggle={() => setSidebarOpen(p => !p)} />
      <div className={cn("flex flex-1 min-h-0", sidebarOpen ? "" : "pl-12")}>
        {/* Input Panel */}
        <div className="w-full md:w-[380px] flex-shrink-0 border-r border-border p-6 overflow-y-auto">
          <h2 className="text-lg font-semibold text-foreground mb-1">SEO Analysis</h2>
          <p className="text-xs text-muted-foreground mb-5">Research keywords or audit existing content.</p>
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-medium mb-2 block">Analysis Mode</Label>
              <div className="flex items-center gap-3 p-1 bg-secondary rounded-lg">
                <button onClick={() => setAnalysisMode('keyword')} className={cn("flex-1 text-sm py-2 px-3 rounded-md font-medium transition-colors", analysisMode === 'keyword' ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  Keyword Research
                </button>
                <button onClick={() => setAnalysisMode('audit')} className={cn("flex-1 text-sm py-2 px-3 rounded-md font-medium transition-colors", analysisMode === 'audit' ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  Content Audit
                </button>
              </div>
            </div>

            {analysisMode === 'keyword' ? (
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Target Keyword / Topic *</Label>
                <Input placeholder="e.g. AI marketing tools" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
              </div>
            ) : (
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Content to Audit *</Label>
                <Textarea placeholder="Paste your content here for SEO analysis..." value={auditContent} onChange={(e) => setAuditContent(e.target.value)} rows={10} />
              </div>
            )}

            <Button onClick={handleAnalyze} disabled={loading || (analysisMode === 'keyword' ? !keyword.trim() : !auditContent.trim())} className="w-full mt-2">
              {loading ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</> : <><FiSearch className="w-4 h-4 mr-2" /> Run SEO Analysis</>}
            </Button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && <ContentSkeleton message="Analyzing keywords and content..." />}
          {error && !loading && <ErrorBanner message={error} onRetry={handleAnalyze} />}
          {!loading && !error && !displayResult && (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <FiTrendingUp className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">SEO Insights Await</h3>
              <p className="text-sm text-muted-foreground max-w-sm">Enter a keyword or paste content to start your SEO analysis.</p>
            </div>
          )}
          {!loading && !error && displayResult && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <ScoreGauge score={displayResult?.overall_score ?? 0} />
                  <div>
                    <h2 className="text-lg font-bold text-foreground">SEO Analysis Results</h2>
                    <Badge variant="secondary" className="mt-1">{displayResult?.analysis_mode ?? 'Analysis'}</Badge>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button variant="outline" size="sm" onClick={handleCopy}>
                    {copied ? <><FiCheck className="w-3.5 h-3.5 mr-1.5" /> Copied</> : <><FiCopy className="w-3.5 h-3.5 mr-1.5" /> Copy All</>}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleAnalyze} disabled={loading}>
                    <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" /> Re-analyze
                  </Button>
                </div>
              </div>

              {keywordBadges.length > 0 && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Keywords</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="flex flex-wrap gap-2">
                      {keywordBadges.map((kw, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{kw}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {displayResult?.recommendations && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {renderMarkdown(displayResult.recommendations)}
                  </CardContent>
                </Card>
              )}

              {displayResult?.meta_tags && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Meta Tag Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {renderMarkdown(displayResult.meta_tags)}
                  </CardContent>
                </Card>
              )}

              {displayResult?.competitor_insights && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Competitor Insights</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {renderMarkdown(displayResult.competitor_insights)}
                  </CardContent>
                </Card>
              )}

              {displayResult?.action_items && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Action Items</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {renderMarkdown(displayResult.action_items)}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// Design Studio Tab
// ============================================================
function DesignStudio({ sampleMode, history, setHistory, activeAgentId, setActiveAgentId }: { sampleMode: boolean; history: HistoryItem[]; setHistory: React.Dispatch<React.SetStateAction<HistoryItem[]>>; activeAgentId: string | null; setActiveAgentId: (id: string | null) => void }) {
  const [description, setDescription] = useState('')
  const [style, setStyle] = useState('Minimalist')
  const [dimensions, setDimensions] = useState('Landscape')
  const [mood, setMood] = useState('')
  const [brandNotes, setBrandNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<DesignResult | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const displayResult = sampleMode && !result ? SAMPLE_DESIGN : result
  const displayImage = sampleMode && !imageUrl ? null : imageUrl

  const dimensionOptions = [
    { value: 'Square', label: 'Square', desc: '1:1' },
    { value: 'Landscape', label: 'Landscape', desc: '16:9' },
    { value: 'Portrait', label: 'Portrait', desc: '9:16' },
    { value: 'Story', label: 'Story', desc: '9:16' },
  ]

  const handleGenerate = useCallback(async () => {
    if (!description.trim()) return
    setLoading(true)
    setError(null)
    setActiveAgentId(GRAPHIC_DESIGNER_ID)
    const message = `Create a ${style} style marketing graphic: ${description}. Dimensions: ${dimensions}. ${mood ? `Mood/colors: ${mood}.` : ''} ${brandNotes ? `Brand notes: ${brandNotes}` : ''}`
    try {
      const res = await callAIAgent(message, GRAPHIC_DESIGNER_ID)
      setActiveAgentId(null)
      if (res.success) {
        const data = parseAgentResult(res) as DesignResult
        setResult(data)
        const images = res.module_outputs?.artifact_files
        let imgUrl: string | null = null
        if (Array.isArray(images) && images.length > 0) {
          imgUrl = images[0]?.file_url ?? null
        }
        setImageUrl(imgUrl)
        setHistory(prev => [{
          id: crypto.randomUUID(),
          title: data?.image_description || description.slice(0, 60),
          type: data?.style_applied || style,
          timestamp: new Date(),
          data,
          imageUrl: imgUrl ?? undefined,
        }, ...prev])
      } else {
        setError(res.error || 'Failed to generate graphic')
      }
    } catch (e: any) {
      setError(e?.message || 'Network error')
      setActiveAgentId(null)
    }
    setLoading(false)
  }, [description, style, dimensions, mood, brandNotes, setHistory, setActiveAgentId])

  const handleHistorySelect = useCallback((item: HistoryItem) => {
    setResult(item.data)
    setImageUrl(item.imageUrl ?? null)
  }, [])

  const thumbnails = useMemo(() => {
    return history.filter(h => h.imageUrl)
  }, [history])

  return (
    <div className="flex h-full relative">
      <HistorySidebar items={history} onSelect={handleHistorySelect} isOpen={sidebarOpen} onToggle={() => setSidebarOpen(p => !p)} />
      <div className={cn("flex flex-1 min-h-0", sidebarOpen ? "" : "pl-12")}>
        {/* Brief Form */}
        <div className="w-full md:w-[380px] flex-shrink-0 border-r border-border p-6 overflow-y-auto">
          <h2 className="text-lg font-semibold text-foreground mb-1">Design Brief</h2>
          <p className="text-xs text-muted-foreground mb-5">Describe your vision to generate a marketing graphic.</p>
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Description *</Label>
              <Textarea placeholder="What should the image depict? Be specific about elements, composition, and text overlays..." value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Style</Label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Minimalist">Minimalist</SelectItem>
                  <SelectItem value="Bold">Bold</SelectItem>
                  <SelectItem value="Photorealistic">Photorealistic</SelectItem>
                  <SelectItem value="Illustrated">Illustrated</SelectItem>
                  <SelectItem value="Flat Design">Flat Design</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium mb-2 block">Dimensions</Label>
              <div className="grid grid-cols-2 gap-2">
                {dimensionOptions.map((opt) => (
                  <button key={opt.value} onClick={() => setDimensions(opt.value)} className={cn("p-2.5 rounded-lg border text-center transition-all text-sm", dimensions === opt.value ? "border-primary bg-primary/10 text-foreground font-medium" : "border-border hover:border-primary/40 text-muted-foreground")}>
                    <span className="block">{opt.label}</span>
                    <span className="text-[10px] text-muted-foreground">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Mood / Color Direction</Label>
              <Input placeholder="e.g. warm sunset tones, vibrant and energetic" value={mood} onChange={(e) => setMood(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Brand Notes</Label>
              <Textarea placeholder="Brand guidelines, logo placement, typography preferences..." value={brandNotes} onChange={(e) => setBrandNotes(e.target.value)} rows={2} />
            </div>
            <Button onClick={handleGenerate} disabled={loading || !description.trim()} className="w-full mt-2">
              {loading ? <><FiLoader className="w-4 h-4 mr-2 animate-spin" /> Designing...</> : <><FiImage className="w-4 h-4 mr-2" /> Generate Graphic</>}
            </Button>
          </div>
        </div>

        {/* Image Preview Panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && <ImageSkeleton message="Designing your graphic..." />}
          {error && !loading && <ErrorBanner message={error} onRetry={handleGenerate} />}
          {!loading && !error && !displayResult && (
            <div className="flex flex-col items-center justify-center h-full text-center px-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <FiPenTool className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Design Studio</h3>
              <p className="text-sm text-muted-foreground max-w-sm">Describe your vision to generate your first marketing graphic.</p>
            </div>
          )}
          {!loading && !error && displayResult && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-foreground">Generated Graphic</h2>
                  <div className="flex items-center gap-2 mt-1">
                    {displayResult?.style_applied && <Badge variant="secondary">{displayResult.style_applied}</Badge>}
                    {displayResult?.dimensions && <Badge variant="outline" className="text-xs">{displayResult.dimensions}</Badge>}
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {displayImage && (
                    <a href={displayImage} download target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm">
                        <FiDownload className="w-3.5 h-3.5 mr-1.5" /> Download
                      </Button>
                    </a>
                  )}
                  <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading || !description.trim()}>
                    <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" /> Regenerate
                  </Button>
                </div>
              </div>

              {displayImage && (
                <Card className="overflow-hidden backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardContent className="p-2">
                    <img src={displayImage} alt={displayResult?.image_description ?? 'Generated graphic'} className="w-full rounded-lg object-contain max-h-[500px]" />
                  </CardContent>
                </Card>
              )}

              {!displayImage && sampleMode && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardContent className="p-8 flex items-center justify-center">
                    <div className="w-full aspect-video rounded-lg bg-gradient-to-br from-orange-200 via-amber-100 to-rose-200 flex items-center justify-center">
                      <div className="text-center">
                        <FiImage className="w-12 h-12 text-orange-400 mx-auto mb-2" />
                        <p className="text-sm text-orange-600 font-medium">Sample Image Preview</p>
                        <p className="text-xs text-orange-500/70">Actual images will appear here after generation</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {displayResult?.image_description && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Image Description</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <p className="text-sm text-foreground/90 leading-relaxed">{displayResult.image_description}</p>
                  </CardContent>
                </Card>
              )}

              {displayResult?.design_notes && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Design Notes</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {renderMarkdown(displayResult.design_notes)}
                  </CardContent>
                </Card>
              )}

              {displayResult?.usage_suggestions && (
                <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm font-semibold">Usage Suggestions</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {renderMarkdown(displayResult.usage_suggestions)}
                  </CardContent>
                </Card>
              )}

              {thumbnails.length > 1 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Previous Generations</p>
                  <div className="flex gap-2 flex-wrap">
                    {thumbnails.map((item) => (
                      <button key={item.id} onClick={() => handleHistorySelect(item)} className="w-20 h-20 rounded-lg overflow-hidden border border-border hover:border-primary transition-colors flex-shrink-0">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// Agent Status Panel
// ============================================================
function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18]">
      <CardHeader className="py-3 px-4">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <FiActivity className="w-4 h-4 text-primary" />
          AI Agents
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-0">
        <div className="space-y-2">
          {AGENTS.map((agent) => {
            const isActive = activeAgentId === agent.id
            return (
              <div key={agent.id} className={cn("flex items-center gap-3 p-2 rounded-lg transition-colors", isActive ? "bg-primary/10" : "")}>
                <div className={cn("w-2 h-2 rounded-full flex-shrink-0", isActive ? "bg-primary animate-pulse" : "bg-muted-foreground/30")} />
                <div className="flex-1 min-w-0">
                  <p className={cn("text-xs font-medium truncate", isActive ? "text-primary" : "text-foreground")}>{agent.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{agent.purpose}</p>
                </div>
                {isActive && <Badge className="text-[10px] py-0 px-1.5 flex-shrink-0">Active</Badge>}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================
// Main Page Component
// ============================================================
export default function Page() {
  const [activeTab, setActiveTab] = useState('content')
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const [contentHistory, setContentHistory] = useState<HistoryItem[]>([])
  const [seoHistory, setSeoHistory] = useState<HistoryItem[]>([])
  const [designHistory, setDesignHistory] = useState<HistoryItem[]>([])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
        {/* Gradient background layer */}
        <div className="fixed inset-0 -z-10" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }} />

        {/* Top Navigation */}
        <header className="sticky top-0 z-40 border-b border-border backdrop-blur-[16px] bg-white/75">
          <div className="flex items-center justify-between px-6 py-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <FiZap className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground tracking-tight">Marketing Command Center</h1>
                <p className="text-xs text-muted-foreground">AI-powered content, SEO, and design in one workspace</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
            </div>
          </div>
        </header>

        {/* Main Content with Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col" style={{ height: 'calc(100vh - 65px)' }}>
          {/* Tab Bar */}
          <div className="border-b border-border bg-card/50 backdrop-blur-sm px-6">
            <TabsList className="bg-transparent h-auto p-0 gap-1">
              <TabsTrigger value="content" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none rounded-lg px-4 py-2.5 text-sm font-medium gap-2">
                <FiEdit3 className="w-4 h-4" />
                Content Studio
              </TabsTrigger>
              <TabsTrigger value="seo" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none rounded-lg px-4 py-2.5 text-sm font-medium gap-2">
                <FiTrendingUp className="w-4 h-4" />
                SEO Analyzer
              </TabsTrigger>
              <TabsTrigger value="design" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none rounded-lg px-4 py-2.5 text-sm font-medium gap-2">
                <FiPenTool className="w-4 h-4" />
                Design Studio
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab Content */}
          <TabsContent value="content" className="flex-1 m-0 min-h-0">
            <ContentStudio sampleMode={sampleMode} history={contentHistory} setHistory={setContentHistory} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />
          </TabsContent>
          <TabsContent value="seo" className="flex-1 m-0 min-h-0">
            <SEOAnalyzer sampleMode={sampleMode} history={seoHistory} setHistory={setSeoHistory} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />
          </TabsContent>
          <TabsContent value="design" className="flex-1 m-0 min-h-0">
            <DesignStudio sampleMode={sampleMode} history={designHistory} setHistory={setDesignHistory} activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId} />
          </TabsContent>
        </Tabs>

        {/* Agent Status - fixed bottom left */}
        <div className="fixed bottom-4 left-4 z-30 w-72">
          <AgentStatusPanel activeAgentId={activeAgentId} />
        </div>
      </div>
    </ErrorBoundary>
  )
}
