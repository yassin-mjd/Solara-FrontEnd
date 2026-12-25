import { ArrowRight, ArrowUpRight, SunMedium, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'

const solarPhoto = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1800&q=85'

export default function PublicLanding() {
  return (
    <main className="public-landing">
      <header className="public-header"><Link className="public-brand" to="/"><span><SunMedium size={23} /></span>solara</Link><nav aria-label="Public navigation"><a href="#solutions">Solutions</a><a href="#approach">Our approach</a><a href="#impact">Impact</a></nav><Link className="public-demo-link" to="/login">Sign in <ArrowUpRight size={15} /></Link></header>
      <section className="public-hero">
        <div className="public-hero__copy"><span className="public-eyebrow"><i /> CLEAN ENERGY, WELL DELIVERED</span><h1>Good energy.<br /><em>Made practical.</em></h1><p>From the first site visit to the final handover, we make solar projects easier to plan, build, and follow.</p><div className="public-hero__actions"><Link to="/login" className="public-primary">Sign in to your workspace <ArrowRight size={17} /></Link><Link to="/register" className="public-secondary">Create a client account</Link></div><div className="public-proof"><div className="proof-avatar-stack"><span>SE</span><span>PM</span><span>TE</span></div><div><strong>One team, every step.</strong><small>Project care from request to handover</small></div></div></div>
        <div className="public-hero__visual"><img src={solarPhoto} alt="Solar panels catching the afternoon sun" /><div className="photo-caption"><span><Zap size={15} fill="currentColor" /> POWERING WHAT’S NEXT</span><strong>Thoughtful solar.<br />Lasting impact.</strong></div><div className="public-floating-card"><span className="floating-icon"><SunMedium size={17} /></span><div><small>Project journey</small><strong>Request to handover <i>↗</i></strong></div><span className="floating-pulse" /></div></div>
      </section>
      <section className="public-stat-strip" id="impact"><div><span>Built around the whole journey</span><strong>One clear view from first request to final handover.</strong></div><div className="public-stat"><strong>Requests</strong><span>Track installation and service progress</span></div><div className="public-stat"><strong>Projects</strong><span>Follow plans, tasks and milestones</span></div><div className="public-stat"><strong>Reports</strong><span>Review field work and decisions</span></div></section>
      <section className="public-bottom" id="solutions"><span id="approach">SOLAR, WITHOUT THE GUESSWORK</span><p>Designed for project teams, technicians, and customers to stay in sync.</p><Link to="/login">Open your workspace <ArrowUpRight size={15} /></Link></section>
    </main>
  )
}
