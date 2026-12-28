import React, { createContext, useContext, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, BriefcaseBusiness, ChevronRight, CircleHelp, Code2, Compass, GraduationCap, Laptop, LogIn, Menu, MessageCircle, Newspaper, Search, ShieldCheck, Sparkles, Wrench, X } from 'lucide-react';
import { account, configured, getCurrentUser, isAdmin, ids, tablesDB, ID, listPublished, Query, Permission, Role } from './lib/appwrite';

const AuthContext = createContext({ user: null, refresh: async()=>{} });
const categories = [
  {icon: Laptop, title:'Technology & IT', desc:'Tech news, support, software and practical guides', color:'blue', href:'/explore?category=Technology%20%26%20IT'},
  {icon: BriefcaseBusiness, title:'Jobs & Careers', desc:'Discover opportunities and grow your career', color:'orange', href:'/jobs'},
  {icon: GraduationCap, title:'Education & Learning', desc:'Study resources, skills and learning pathways', color:'purple', href:'/explore?category=Education%20%26%20Learning'},
  {icon: Compass, title:'Gaming & Entertainment', desc:'Gaming, digital culture and entertainment', color:'green', href:'/explore?category=Gaming%20%26%20Entertainment'},
  {icon: Wrench, title:'Free Online Tools', desc:'Useful tools for everyday digital tasks', color:'pink', href:'/tools'},
  {icon: Sparkles, title:'Digital Services & Marketplace', desc:'Find and showcase digital services', color:'yellow', href:'/services'},
];
function Header(){
  const {user,admin}=useContext(AuthContext);
  const [open,setOpen]=useState(false);
  return <header className="header"><div className="container nav-wrap"><Link to="/" className="brand"><span className="brand-mark">i</span><span>iConnect <b>Hub</b></span></Link><button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<Menu/>}</button><nav className={open?'nav open':'nav'}><NavLink to="/explore">Explore</NavLink><NavLink to="/jobs">Jobs</NavLink><NavLink to="/tools">Free tools</NavLink><NavLink to="/about">About</NavLink><NavLink to="/contact">Contact</NavLink>{admin&&<Link className="nav-cta" to="/admin">Admin Dashboard</Link>}{user?<Link className="nav-cta" to="/account">My account</Link>:<Link className="nav-cta" to="/login"><LogIn size={16}/> Sign in</Link>}</nav></div></header>
}
function Footer(){return <footer className="footer"><div className="container footer-grid"><div><Link to="/" className="brand footer-brand"><span className="brand-mark">i</span><span>iConnect <b>Hub</b></span></Link><p>Discover. Learn. Connect.<br/>A digital hub for ideas, opportunities and practical tools.</p></div><div><b>Explore</b><Link to="/explore">Articles & guides</Link><Link to="/jobs">Jobs & careers</Link><Link to="/tools">Free tools</Link></div><div><b>iConnect Hub</b><Link to="/about">About us</Link><Link to="/contact">Contact</Link><Link to="/login">Member sign in</Link></div><div><b>Stay connected</b><p>Get useful updates and opportunities in your inbox.</p><Newsletter/></div></div><div className="container copyright">© {new Date().getFullYear()} iConnect Hub. Built for Malawi and the world.</div></footer>}
function Newsletter(){const [email,setEmail]=useState('');const [msg,setMsg]=useState('');async function submit(e){e.preventDefault();setMsg('');if(!configured){setMsg('Connect your Appwrite database to activate subscriptions.');return;}try{await tablesDB.createRow({databaseId:ids.database,tableId:ids.newsletter,rowId:ID.unique(),data:{email,created_at:new Date().toISOString()},permissions:[Permission.read(Role.team('6b32806600296a83d7c7')),Permission.delete(Role.team('6b32806600296a83d7c7'))]});setEmail('');setMsg('You are subscribed. Thank you!');}catch(err){setMsg(err.message||'Could not subscribe. Please try again.');}}return <form className="newsletter" onSubmit={submit}><input type="email" required placeholder="Your email address" value={email} onChange={e=>setEmail(e.target.value)}/><button aria-label="Subscribe"><ArrowRight size={18}/></button>{msg&&<small>{msg}</small>}</form>}
function Home(){return <><section className="hero"><div className="hero-glow glow-one"/><div className="hero-glow glow-two"/><div className="container hero-grid"><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> YOUR DIGITAL DISCOVERY PLATFORM</span><h1>Connect to what<br/> <span>moves you forward.</span></h1><p className="hero-text">Explore technology, discover career opportunities, build new skills and find digital tools — all in one place.</p><div className="hero-actions"><Link className="btn btn-primary" to="/explore">Explore the hub <ArrowRight size={17}/></Link><Link className="btn btn-ghost" to="/about">Discover iConnect Hub</Link></div><div className="hero-proof"><span><ShieldCheck size={16}/> Practical resources</span><span><CircleHelp size={16}/> Made to help you grow</span></div></div><div className="hero-art"><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="art-core"><span>i</span></div><div className="float-card float-top"><Code2/><div><b>Technology</b><small>Learn & build</small></div></div><div className="float-card float-right"><BriefcaseBusiness/><div><b>Opportunities</b><small>Find your next step</small></div></div><div className="float-card float-bottom"><GraduationCap/><div><b>Knowledge</b><small>Grow every day</small></div></div><div className="art-dot dot-a"/><div className="art-dot dot-b"/></div></div></section><section className="section"><div className="container"><div className="section-head"><div><span className="eyebrow dark">EXPLORE YOUR INTERESTS</span><h2>One hub. Many possibilities.</h2><p>Find the information and resources you need to take your next step.</p></div><Link className="text-link" to="/explore">Explore all <ArrowRight size={16}/></Link></div><div className="category-grid">{categories.map(({icon:Icon,title,desc,color,href})=><Link to={href} className="category-card" key={title}><span className={'category-icon '+color}><Icon size={22}/></span><h3>{title}</h3><p>{desc}</p><span className="card-arrow"><ArrowRight size={17}/></span></Link>)}</div></div></section><section className="cta-band"><div className="container cta-inner"><div><span className="eyebrow">START EXPLORING</span><h2>Your next opportunity could be one click away.</h2><p>Browse resources, learn something useful and stay connected.</p></div><Link className="btn btn-light" to="/explore">Get started <ArrowRight size={17}/></Link></div></section></>}
function PageHero({tag,title,desc}){return <section className="page-hero"><div className="container"><span className="eyebrow dark">{tag}</span><h1>{title}</h1><p>{desc}</p></div></section>}
function Explore(){
  const [items,setItems]=useState([]);
  const [search,setSearch]=useState('');
  useEffect(()=>{listPublished(ids.articles,100).then(setItems)},[]);
  const filtered=items.filter(x=>
    (x.title||'').toLowerCase().includes(search.toLowerCase())||
    (x.category||'').toLowerCase().includes(search.toLowerCase())||
    (x.content||'').toLowerCase().includes(search.toLowerCase())
  );
  return <>
    <PageHero tag="THE KNOWLEDGE SPACE" title="Explore ideas. Build knowledge." desc="Discover articles, practical guides and resources across technology, education, gaming and more."/>
    <section className="section"><div className="container">
      <div className="search-bar"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search articles and categories..."/></div>
      {!configured&&<Notice/>}
      {filtered.length?<div className="content-grid">{filtered.map(item=>
        <Link to={'/article/'+item.$id} className="content-card" key={item.$id}>
          {item.image_url&&<img src={item.image_url} alt={item.title}/>}
          <div className="content-card-body">
            <span className="tag">{item.category}</span>
            <h3>{item.title}</h3>
            <p>{(item.content||'').slice(0,150)}{(item.content||'').length>150?'…':''}</p>
            <small>{item.created_at?new Date(item.created_at).toLocaleDateString():''} · Read article →</small>
          </div>
        </Link>
      )}</div>:<Empty icon={Newspaper} title="No matching articles" text="Published articles will appear here. Try another search or check back soon."/>}
    </div></section>
  </>;
}
function ArticleDetail(){
  const {id}=useParams();
  const [article,setArticle]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    setLoading(true);
    tablesDB.getRow({databaseId:ids.database,tableId:ids.articles,rowId:id})
      .then(row=>{if(active&&row.status==='published')setArticle(row);else if(active)setError('This article is not available.');})
      .catch(()=>{if(active)setError('This article could not be found or is no longer available.');})
      .finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[id]);
  if(loading)return <div className="loading">Loading article…</div>;
  if(error||!article)return <section className="section"><div className="container"><Empty icon={Newspaper} title="Article unavailable" text={error||'This article could not be found.'}/><Link className="btn btn-primary" to="/explore">Back to Explore</Link></div></section>;
  return <section className="section"><article className="container article-detail">
    <Link to="/explore" className="text-link">← Back to Explore</Link>
    <span className="tag">{article.category}</span>
    <h1>{article.title}</h1>
    <p className="article-meta">Published {article.created_at?new Date(article.created_at).toLocaleDateString():''}</p>
    {article.image_url&&<img className="article-image" src={article.image_url} alt={article.title}/>}
    <div className="article-content">{article.content}</div>
  </article></section>;
}
function Jobs(){const [items,setItems]=useState([]);useEffect(()=>{listPublished(ids.jobs).then(setItems)},[]);return <><PageHero tag="CAREERS & OPPORTUNITIES" title="Find your next opportunity." desc="Explore job listings and career resources. Opportunities for Malawi and beyond."/><section className="section"><div className="container">{!configured&&<Notice/>}{items.length?<div className="job-list">{items.map(job=><article className="job-card" key={job.$id}><div className="job-symbol"><BriefcaseBusiness/></div><div className="job-info"><span className="tag">{job.location}</span><h3>{job.title}</h3><p>{job.company} · {job.description?.slice(0,130)}</p>{job.deadline&&<small>Deadline: {new Date(job.deadline).toLocaleDateString()}</small>}</div>{job.application_url&&<a className="btn btn-outline" href={job.application_url} target="_blank" rel="noreferrer">Apply <ArrowRight size={16}/></a>}</article>)}</div>:<Empty icon={BriefcaseBusiness} title="No published jobs yet" text="New opportunities will be listed here as they become available."/>}</div></section></>}
function Tools(){
  const [amount,setAmount]=useState('100');
  const [rate,setRate]=useState('');
  const [text,setText]=useState('');
  const [wordText,setWordText]=useState('');
  const [urlText,setUrlText]=useState('');
  const [urlMode,setUrlMode]=useState('encode');
  const n=Number(amount);
  const result=amount!==''&&rate!==''&&Number.isFinite(n*Number(rate)/100)?(n*Number(rate)/100).toLocaleString():'—';
  let urlResult='';
  try{urlResult=urlText?(urlMode==='encode'?encodeURIComponent(urlText):decodeURIComponent(urlText)):'—';}
  catch{urlResult='Invalid encoded URL text';}
  const words=wordText.trim()?wordText.trim().split(/\s+/).length:0;
  return <>
    <PageHero tag="FREE DIGITAL UTILITIES" title="Simple tools. Useful results." desc="Free browser-based tools to make everyday digital tasks easier. No account required."/>
    <section className="section"><div className="container tool-grid">
      <div className="tool-card"><span className="tool-icon blue"><Wrench/></span><h3>Percentage calculator</h3><p>Calculate a percentage of any number.</p>
        <label>Number<input type="number" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
        <label>Percentage (%)<input type="number" value={rate} onChange={e=>setRate(e.target.value)} placeholder="e.g. 15"/></label>
        <div className="tool-result">Result <b>{result}</b></div>
      </div>
      <div className="tool-card"><span className="tool-icon purple"><Code2/></span><h3>Text case converter</h3><p>Convert text to uppercase, lowercase or title case.</p>
        <label>Your text<textarea rows="4" value={text} onChange={e=>setText(e.target.value)} placeholder="Type or paste your text..."/></label>
        <div className="tool-buttons">
          <button className="btn btn-outline" onClick={()=>setText(text.toUpperCase())}>UPPERCASE</button>
          <button className="btn btn-outline" onClick={()=>setText(text.toLowerCase())}>lowercase</button>
          <button className="btn btn-outline" onClick={()=>setText(text.replace(/\b\w/g,c=>c.toUpperCase()))}>Title Case</button>
        </div>
      </div>
      <div className="tool-card"><span className="tool-icon green"><ShieldCheck/></span><h3>Password generator</h3><p>Generate a random password in your browser.</p><PasswordGenerator/></div>
      <div className="tool-card"><span className="tool-icon orange"><BookOpen/></span><h3>Word counter</h3><p>Count words, characters and sentences in your text.</p>
        <label>Your text<textarea rows="5" value={wordText} onChange={e=>setWordText(e.target.value)} placeholder="Paste or type your text..."/></label>
        <div className="tool-result">Words <b>{words.toLocaleString()}</b></div>
        <div className="tool-result">Characters <b>{wordText.length.toLocaleString()}</b></div>
        <div className="tool-result">Characters without spaces <b>{wordText.replace(/\s/g,'').length.toLocaleString()}</b></div>
        <div className="tool-result">Sentences <b>{wordText.trim()?((wordText.match(/[.!?]+(?=\s|$)/g)||[]).length||1):0}</b></div>
      </div>
      <div className="tool-card"><span className="tool-icon pink"><Compass/></span><h3>URL encoder / decoder</h3><p>Encode text for URLs or decode URL-encoded text.</p>
        <label>Text or URL<textarea rows="4" value={urlText} onChange={e=>setUrlText(e.target.value)} placeholder="Enter text or encoded URL..."/></label>
        <div className="tool-buttons">
          <button className="btn btn-outline" onClick={()=>setUrlMode('encode')}>Encode</button>
          <button className="btn btn-outline" onClick={()=>setUrlMode('decode')}>Decode</button>
        </div>
        <div className="tool-result">{urlMode==='encode'?'Encoded result':'Decoded result'}<b className="tool-output">{urlResult}</b></div>
        <button className="btn btn-outline" onClick={()=>navigator.clipboard?.writeText(urlResult)} disabled={!urlText||urlResult==='Invalid encoded URL text'}>Copy result</button>
      </div>
    </div></section>
  </>;
}
function PasswordGenerator(){const [password,setPassword]=useState('');function generate(){const chars='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*';let value='';const bytes=crypto.getRandomValues(new Uint8Array(18));bytes.forEach(b=>value+=chars[b%chars.length]);setPassword(value)}return <><button className="btn btn-primary" onClick={generate}>Generate password <Sparkles size={16}/></button>{password&&<div className="generated"><code>{password}</code><button onClick={()=>navigator.clipboard?.writeText(password)} title="Copy"><ArrowRight size={16}/></button></div>}</>}
function Notice(){return <div className="notice"><CircleHelp size={18}/><span>Appwrite is not connected yet. Add your database details to the environment file to load live content.</span></div>}
function Empty({icon:Icon,title,text}){return <div className="empty"><span><Icon size={28}/></span><h3>{title}</h3><p>{text}</p></div>}
function About(){return <><PageHero tag="ABOUT ICONNECT HUB" title="A place to discover, learn and connect." desc="iConnect Hub brings useful digital information, opportunities and tools together in one accessible platform."/><section className="section"><div className="container about-layout"><div><span className="eyebrow dark">OUR PURPOSE</span><h2>Making digital opportunities easier to find.</h2><p>From practical technology guidance to career opportunities and learning resources, iConnect Hub is designed to help people move forward with confidence.</p><p>We are building a welcoming digital space for Malawi and a wider global audience — useful, accessible and always growing.</p></div><div className="about-panel"><div><Sparkles/><b>Discover</b><span>Explore ideas and useful resources.</span></div><div><BookOpen/><b>Learn</b><span>Build knowledge and practical skills.</span></div><div><MessageCircle/><b>Connect</b><span>Find services, people and opportunities.</span></div></div></div></section></>}
function Contact(){const [form,setForm]=useState({name:'',email:'',subject:'',message:''});const [status,setStatus]=useState('');async function submit(e){e.preventDefault();setStatus('');if(!configured){setStatus('Appwrite connection is not configured yet.');return;}try{await tablesDB.createRow({databaseId:ids.database,tableId:ids.contact,rowId:ID.unique(),data:{...form,created_at:new Date().toISOString()},permissions:[Permission.read(Role.team('6b32806600296a83d7c7')),Permission.delete(Role.team('6b32806600296a83d7c7'))]});setForm({name:'',email:'',subject:'',message:''});setStatus('Your message has been sent. Thank you!');}catch(err){setStatus(err.message||'Could not send your message. Please try again.');}}return <><PageHero tag="GET IN TOUCH" title="We would love to hear from you." desc="Have a question, suggestion or partnership idea? Send the iConnect Hub team a message."/><section className="section"><div className="container contact-layout"><div><h2>Let's start a conversation.</h2><p>Use the form to share your question or feedback. We appreciate hearing from our community.</p><div className="contact-note"><MessageCircle/><div><b>Community first</b><span>Your feedback helps make iConnect Hub better.</span></div></div></div><form className="form-card" onSubmit={submit}><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><label>Subject<input required value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}/></label><label>Message<textarea required rows="5" value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label><button className="btn btn-primary">Send message <ArrowRight size={16}/></button>{status&&<p className="form-status">{status}</p>}</form></div></section></>}
async function ensureProfile(user, fallbackName = '') {
  try {
    await tablesDB.getRow({
      databaseId: ids.database,
      tableId: ids.profiles,
      rowId: user.$id
    });
  } catch (error) {
    if (error.code !== 404) throw error;

    await tablesDB.createRow({
      databaseId: ids.database,
      tableId: ids.profiles,
      rowId: user.$id,
      data: {
        user_id: user.$id,
        name: user.name || fallbackName || 'Member',
        email: user.email,
        role: 'user',
        created_at: new Date().toISOString()
      },
      permissions: [
        Permission.read(Role.user(user.$id)),
        Permission.update(Role.user(user.$id))
      ]
    });
  }
}

function Login() {
  const { refresh } = useContext(AuthContext);
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (!configured) {
      setError('Appwrite database ID is not configured yet.');
      return;
    }

    try {
      if (mode === 'register') {
        await account.create({
          userId: ID.unique(),
          email,
          password,
          name
        });
      }

      await account.createEmailPasswordSession({ email, password });

      const user = await account.get();
      await ensureProfile(user, name);

      await refresh();
      nav('/account');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    }
  }

  return (
    <section className="auth-section">
      <form className="form-card auth-card" onSubmit={submit}>
        <span className="eyebrow dark">WELCOME TO ICONNECT HUB</span>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>{mode === 'login' ? 'Sign in to continue.' : 'Join the iConnect Hub community.'}</p>

        {mode === 'register' && (
          <label>Full name
            <input required value={name} onChange={e => setName(e.target.value)} />
          </label>
        )}

        <label>Email address
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        </label>

        <label>Password
          <input type="password" minLength="8" required value={password} onChange={e => setPassword(e.target.value)} />
        </label>

        <button className="btn btn-primary full">
          {mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16}/>
        </button>

        {error && <p className="form-status">{error}</p>}

        <p className="switch-auth">
          {mode === 'login' ? "New to iConnect Hub?" : "Already have an account?"}
          {' '}
          <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>
      </form>
    </section>
  );
}
function Account(){const {user,refresh}=useContext(AuthContext);const nav=useNavigate();async function logout(){await account.deleteSession({sessionId:'current'});await refresh();nav('/');}if(!user)return <section className="auth-section"><div className="empty"><h3>You are not signed in</h3><p>Sign in to access your account.</p><Link className="btn btn-primary" to="/login">Sign in</Link></div></section>;return <section className="section"><div className="container account-card"><span className="eyebrow dark">YOUR ACCOUNT</span><h1>Welcome, {user.name||'member'}.</h1><p>{user.email}</p><p>Your account is connected to Appwrite Authentication.</p><button className="btn btn-outline" onClick={logout}>Sign out</button></div></section>}
function Services(){
  const [services,setServices]=useState([]);
  const [search,setSearch]=useState('');
  const [category,setCategory]=useState('All');
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');

  useEffect(()=>{
    listPublished(ids.services,100)
      .then(setServices)
      .catch(err=>setError(err.message))
      .finally(()=>setLoading(false));
  },[]);

  const categories=['All',...new Set(services.map(s=>s.category).filter(Boolean))];
  const filtered=services.filter(service=>{
    const text=[service.title,service.category,service.provider,service.location,service.description].join(' ').toLowerCase();
    return text.includes(search.toLowerCase()) &&
      (category==='All'||service.category===category);
  });

  return <>
    <PageHero tag="DIGITAL SERVICES" title="Discover digital services."
      desc="Find skilled service providers, explore their offerings and connect directly."/>
    <section className="section">
      <div className="container">
        <div className="marketplace-controls">
          <input aria-label="Search services" placeholder="Search services, providers or locations..."
            value={search} onChange={e=>setSearch(e.target.value)}/>
          <select aria-label="Filter by category" value={category}
            onChange={e=>setCategory(e.target.value)}>
            {categories.map(item=><option key={item}>{item}</option>)}
          </select>
        </div>
        {loading?<p>Loading services...</p>:error?
          <p role="alert">Could not load services: {error}</p>:
          filtered.length===0?
            <Empty icon={Sparkles} title="No services found"
              text="Try another search, or check back as more providers join iConnect Hub."/>:
            <div className="service-grid">
              {filtered.map(service=><article className="service-card" key={service.$id}>
                {service.image_url&&<img src={service.image_url} alt={service.title}
                  onError={e=>{e.currentTarget.style.display='none';}}/>}
                <div className="service-card-content">
                  <span className="eyebrow dark">{service.category}</span>
                  <h2>{service.title}</h2>
                  <p>{service.description}</p>
                  <div className="service-meta">
                    <span><strong>Provider:</strong> {service.provider}</span>
                    <span><strong>Location:</strong> {service.location}</span>
                    {service.price&&<span><strong>Price:</strong> {service.price}</span>}
                  </div>
                  <div className="service-contact">
                    {service.contact_email&&<a className="btn btn-primary"
                      href={'mailto:'+service.contact_email}>Email provider</a>}
                    {service.contact_phone&&<a className="btn btn-outline"
                      href={'tel:'+service.contact_phone}>Call provider</a>}
                  </div>
                </div>
              </article>)}
            </div>
        }
      </div>
    </section>
  </>;
}

function AdminDashboard(){
  const {user,admin}=useContext(AuthContext);
  const [articles,setArticles]=useState([]);
  const [jobs,setJobs]=useState([]);
  const [messages,setMessages]=useState([]);
  const [subscribers,setSubscribers]=useState([]);
  const [messagesLoading,setMessagesLoading]=useState(true);
  const [subscribersLoading,setSubscribersLoading]=useState(true);
  const [inboxError,setInboxError]=useState('');
  const [loading,setLoading]=useState(true);
  const [jobsLoading,setJobsLoading]=useState(true);
  const [jobSaving,setJobSaving]=useState(false);
  const [editingJobId,setEditingJobId]=useState(null);
  const [jobError,setJobError]=useState('');
  const [jobNotice,setJobNotice]=useState('');
  const [services,setServices]=useState([]);
  const [servicesLoading,setServicesLoading]=useState(true);
  const [serviceSaving,setServiceSaving]=useState(false);
  const [editingServiceId,setEditingServiceId]=useState(null);
  const [serviceError,setServiceError]=useState('');
  const [serviceNotice,setServiceNotice]=useState('');

  const emptyServiceForm={
    title:'',
    category:'IT Support',
    provider:'',
    location:'',
    description:'',
    price:'',
    contact_email:'',
    contact_phone:'',
    image_url:'',
    status:'draft'
  };
  const [serviceForm,setServiceForm]=useState(emptyServiceForm);

  const emptyJobForm={
    title:'',
    company:'',
    location:'',
    description:'',
    application_url:'',
    deadline:'',
    status:'draft'
  };

  const [jobForm,setJobForm]=useState(emptyJobForm);
  const [saving,setSaving]=useState(false);
  const [editingId,setEditingId]=useState(null);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const emptyForm={
    title:'',
    category:'Technology & IT',
    content:'',
    image_url:'',
    status:'draft'
  };
  const [form,setForm]=useState(emptyForm);

  async function loadArticles(){
    setLoading(true);
    setError('');
    try{
      const result=await tablesDB.listRows({
        databaseId:ids.database,
        tableId:ids.articles,
        queries:[
          Query.orderDesc('created_at'),
          Query.limit(100)
        ]
      });
      setArticles(result.rows||[]);
    }catch(err){
      setError('Could not load articles: '+err.message);
    }finally{
      setLoading(false);
    }
  }


  async function loadJobs(){
    setJobsLoading(true);
    setJobError('');
    try{
      const result=await tablesDB.listRows({
        databaseId:ids.database,
        tableId:ids.jobs,
        queries:[
          Query.orderDesc('created_at'),
          Query.limit(100)
        ]
      });
      setJobs(result.rows||[]);
    }catch(err){
      setJobError('Could not load jobs: '+err.message);
    }finally{
      setJobsLoading(false);
    }
  }

  async function loadServices(){
    setServicesLoading(true);
    setServiceError('');
    try{
      const result=await tablesDB.listRows({
        databaseId:ids.database,
        tableId:ids.services,
        queries:[Query.orderDesc('created_at'),Query.limit(100)]
      });
      setServices(result.rows||[]);
    }catch(err){
      setServiceError('Could not load services: '+err.message);
    }finally{
      setServicesLoading(false);
    }
  }

  async function loadMessages(){
    setMessagesLoading(true);
    try{
      const result=await tablesDB.listRows({
        databaseId:ids.database,
        tableId:ids.contact,
        queries:[Query.orderDesc('created_at'),Query.limit(100)]
      });
      setMessages(result.rows||[]);
    }catch(err){setInboxError('Could not load messages: '+err.message);}
    finally{setMessagesLoading(false);}
  }

  async function loadSubscribers(){
    setSubscribersLoading(true);
    try{
      const result=await tablesDB.listRows({
        databaseId:ids.database,
        tableId:ids.newsletter,
        queries:[Query.orderDesc('created_at'),Query.limit(100)]
      });
      setSubscribers(result.rows||[]);
    }catch(err){setInboxError('Could not load subscribers: '+err.message);}
    finally{setSubscribersLoading(false);}
  }

  async function deleteMessage(message){
    if(!window.confirm('Delete this message from '+message.name+'?')) return;
    try{
      await tablesDB.deleteRow({
        databaseId:ids.database,tableId:ids.contact,rowId:message.$id
      });
      await loadMessages();
    }catch(err){setInboxError('Could not delete message: '+err.message);}
  }

  async function deleteSubscriber(subscriber){
    if(!window.confirm('Remove '+subscriber.email+' from subscribers?')) return;
    try{
      await tablesDB.deleteRow({
        databaseId:ids.database,tableId:ids.newsletter,rowId:subscriber.$id
      });
      await loadSubscribers();
    }catch(err){setInboxError('Could not delete subscriber: '+err.message);}
  }

  useEffect(()=>{
    if(admin){
      loadArticles();
      loadJobs();
      loadServices();
      loadMessages();
      loadSubscribers();
    }
  },[admin]);

  function changeField(e){
    setForm(current=>({...current,[e.target.name]:e.target.value}));
  }

  function editArticle(article){
    setEditingId(article.$id);
    setForm({
      title:article.title||'',
      category:article.category||'Technology & IT',
      content:article.content||'',
      image_url:article.image_url||'',
      status:article.status||'draft'
    });
    setNotice('');
    setError('');
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function cancelEdit(){
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setNotice('');
  }

  async function saveArticle(e){
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    const now=new Date().toISOString();
    const data={
      title:form.title.trim(),
      category:form.category,
      content:form.content.trim(),
      image_url:form.image_url.trim(),
      status:form.status,
      author_id:user.$id,
      updated_at:now
    };

    const permissions=[
      Permission.read(Role.team('6b32806600296a83d7c7')),
      Permission.update(Role.team('6b32806600296a83d7c7')),
      Permission.delete(Role.team('6b32806600296a83d7c7')),
      ...(form.status==='published'
        ? [Permission.read(Role.any())]
        : [])
    ];

    try{
      if(editingId){
        await tablesDB.updateRow({
          databaseId:ids.database,
          tableId:ids.articles,
          rowId:editingId,
          data,
          permissions
        });
        setNotice('Article updated successfully.');
      }else{
        await tablesDB.createRow({
          databaseId:ids.database,
          tableId:ids.articles,
          rowId:ID.unique(),
          data:{...data,created_at:now},
          permissions
        });
        setNotice('Article created successfully.');
      }

      setEditingId(null);
      setForm(emptyForm);
      await loadArticles();
    }catch(err){
      setError('Could not save article: '+err.message);
    }finally{
      setSaving(false);
    }
  }

  async function deleteArticle(article){
    if(!window.confirm('Delete "'+article.title+'"? This cannot be undone.')) return;

    setError('');
    setNotice('');
    try{
      await tablesDB.deleteRow({
        databaseId:ids.database,
        tableId:ids.articles,
        rowId:article.$id
      });
      setNotice('Article deleted successfully.');
      if(editingId===article.$id) cancelEdit();
      await loadArticles();
    }catch(err){
      setError('Could not delete article: '+err.message);
    }
  }

  function changeJobField(e){
    setJobForm(current=>({...current,[e.target.name]:e.target.value}));
  }

  function editJob(job){
    setEditingJobId(job.$id);
    setJobForm({
      title:job.title||'',
      company:job.company||'',
      location:job.location||'',
      description:job.description||'',
      application_url:job.application_url||'',
      deadline:job.deadline?job.deadline.slice(0,10):'',
      status:job.status||'draft'
    });
    setJobError('');
    setJobNotice('');
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function cancelJobEdit(){
    setEditingJobId(null);
    setJobForm(emptyJobForm);
    setJobError('');
    setJobNotice('');
  }

  async function saveJob(e){
    e.preventDefault();
    setJobSaving(true);
    setJobError('');
    setJobNotice('');

    const now=new Date().toISOString();
    const data={
      title:jobForm.title.trim(),
      company:jobForm.company.trim(),
      location:jobForm.location.trim(),
      description:jobForm.description.trim(),
      application_url:jobForm.application_url.trim(),
      status:jobForm.status,
      author_id:user.$id,
      ...(jobForm.deadline
        ? {deadline:new Date(jobForm.deadline+'T23:59:59').toISOString()}
        : {}),
      ...(!editingJobId?{created_at:now}:{})
    };

    const permissions=[
      Permission.read(Role.team('6b32806600296a83d7c7')),
      Permission.update(Role.team('6b32806600296a83d7c7')),
      Permission.delete(Role.team('6b32806600296a83d7c7')),
      ...(jobForm.status==='published'
        ? [Permission.read(Role.any())]
        : [])
    ];

    try{
      if(editingJobId){
        await tablesDB.updateRow({
          databaseId:ids.database,
          tableId:ids.jobs,
          rowId:editingJobId,
          data,
          permissions
        });
        setJobNotice('Job updated successfully.');
      }else{
        await tablesDB.createRow({
          databaseId:ids.database,
          tableId:ids.jobs,
          rowId:ID.unique(),
          data,
          permissions
        });
        setJobNotice('Job created successfully.');
      }

      setEditingJobId(null);
      setJobForm(emptyJobForm);
      await loadJobs();
    }catch(err){
      setJobError('Could not save job: '+err.message);
    }finally{
      setJobSaving(false);
    }
  }

  async function deleteJob(job){
    if(!window.confirm('Delete "'+job.title+'"? This cannot be undone.')) return;

    setJobError('');
    setJobNotice('');

    try{
      await tablesDB.deleteRow({
        databaseId:ids.database,
        tableId:ids.jobs,
        rowId:job.$id
      });
      setJobNotice('Job deleted successfully.');
      if(editingJobId===job.$id) cancelJobEdit();
      await loadJobs();
    }catch(err){
      setJobError('Could not delete job: '+err.message);
    }
  }

  function changeServiceField(e){
    setServiceForm(current=>({...current,[e.target.name]:e.target.value}));
  }

  function editService(service){
    setEditingServiceId(service.$id);
    setServiceForm({
      title:service.title||'',
      category:service.category||'IT Support',
      provider:service.provider||'',
      location:service.location||'',
      description:service.description||'',
      price:service.price||'',
      contact_email:service.contact_email||'',
      contact_phone:service.contact_phone||'',
      image_url:service.image_url||'',
      status:service.status||'draft'
    });
    setServiceError('');
    setServiceNotice('');
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function cancelServiceEdit(){
    setEditingServiceId(null);
    setServiceForm(emptyServiceForm);
    setServiceError('');
    setServiceNotice('');
  }

  async function saveService(e){
    e.preventDefault();
    setServiceSaving(true);
    setServiceError('');
    setServiceNotice('');

    const now=new Date().toISOString();
    const data={
      title:serviceForm.title.trim(),
      category:serviceForm.category,
      provider:serviceForm.provider.trim(),
      location:serviceForm.location.trim(),
      description:serviceForm.description.trim(),
      price:serviceForm.price.trim(),
      contact_email:serviceForm.contact_email.trim(),
      contact_phone:serviceForm.contact_phone.trim(),
      image_url:serviceForm.image_url.trim(),
      status:serviceForm.status,
      author_id:user.$id,
      ...(!editingServiceId?{created_at:now}:{})
    };

    const permissions=[
      Permission.read(Role.team('6b32806600296a83d7c7')),
      Permission.update(Role.team('6b32806600296a83d7c7')),
      Permission.delete(Role.team('6b32806600296a83d7c7')),
      ...(serviceForm.status==='published'?[Permission.read(Role.any())]:[])
    ];

    try{
      if(editingServiceId){
        await tablesDB.updateRow({
          databaseId:ids.database,
          tableId:ids.services,
          rowId:editingServiceId,
          data,
          permissions
        });
        setServiceNotice('Service updated successfully.');
      }else{
        await tablesDB.createRow({
          databaseId:ids.database,
          tableId:ids.services,
          rowId:ID.unique(),
          data,
          permissions
        });
        setServiceNotice('Service created successfully.');
      }
      setEditingServiceId(null);
      setServiceForm(emptyServiceForm);
      await loadServices();
    }catch(err){
      setServiceError('Could not save service: '+err.message);
    }finally{
      setServiceSaving(false);
    }
  }

  async function deleteService(service){
    if(!window.confirm('Delete "'+service.title+'"? This cannot be undone.')) return;
    setServiceError('');
    setServiceNotice('');
    try{
      await tablesDB.deleteRow({
        databaseId:ids.database,
        tableId:ids.services,
        rowId:service.$id
      });
      setServiceNotice('Service deleted successfully.');
      if(editingServiceId===service.$id) cancelServiceEdit();
      await loadServices();
    }catch(err){
      setServiceError('Could not delete service: '+err.message);
    }
  }

  if(!admin){
    return <section className="section"><div className="container empty">
      <h2>Access denied</h2>
      <p>You are not authorised to access the administration area.</p>
      <Link className="btn btn-primary" to="/">Return home</Link>
    </div></section>;
  }

  return <section className="section">
    <div className="container">
      <span className="eyebrow dark">ICONNECT HUB MANAGEMENT</span>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {user?.name||'Administrator'}.</p>

      <div className="category-grid">
        <div className="category-card">
          <h3>Articles</h3>
          <p>{articles.length} articles in the system.</p>
        </div>
        <div className="category-card">
          <h3>Jobs</h3>
          <p>{jobs.length} job listings in the system.</p>
        </div>
        <div className="category-card">
          <h3>Services</h3>
          <p>{services.length} service listings in the system.</p>
        </div>
        <div className="category-card">
          <h3>Messages</h3>
          <p>{messages.length} visitor messages.</p>
        </div>
        <div className="category-card">
          <h3>Subscribers</h3>
          <p>{subscribers.length} newsletter subscribers.</p>
        </div>
      </div>

      <div className="account-card" style={{marginTop:'32px'}}>
        <h2>{editingId?'Edit article':'Create an article'}</h2>
        <form onSubmit={saveArticle}>
          <div className="form-group">
            <label htmlFor="article-title">Article title</label>
            <input id="article-title" name="title" value={form.title}
              onChange={changeField} required maxLength={255}/>
          </div>

          <div className="form-group">
            <label htmlFor="article-category">Category</label>
            <select id="article-category" name="category"
              value={form.category} onChange={changeField} required>
              <option>Technology &amp; IT</option>
              <option>Jobs &amp; Careers</option>
              <option>Education &amp; Learning</option>
              <option>Gaming &amp; Entertainment</option>
              <option>Free Online Tools</option>
              <option>Digital Services &amp; Marketplace</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="article-image">Image URL (optional)</label>
            <input id="article-image" name="image_url" type="url"
              value={form.image_url} onChange={changeField}
              placeholder="https://example.com/image.jpg"/>
          </div>

          <div className="form-group">
            <label htmlFor="article-content">Article content</label>
            <textarea id="article-content" name="content"
              value={form.content} onChange={changeField}
              rows="10" required/>
          </div>

          <div className="form-group">
            <label htmlFor="article-status">Publication status</label>
            <select id="article-status" name="status"
              value={form.status} onChange={changeField}>
              <option value="draft">Save as draft</option>
              <option value="published">Publish article</option>
            </select>
          </div>

          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving?'Saving…':editingId?'Update article':'Save article'}
          </button>
          {editingId&&<button className="btn btn-outline" type="button"
            onClick={cancelEdit} style={{marginLeft:'10px'}}>
            Cancel editing
          </button>}
        </form>
      </div>


      <div className="account-card" style={{marginTop:'32px'}}>
        <h2>{editingJobId?'Edit job':'Create a job opportunity'}</h2>
        <form onSubmit={saveJob}>
          <div className="form-group">
            <label htmlFor="job-title">Job title</label>
            <input id="job-title" name="title" value={jobForm.title}
              onChange={changeJobField} required maxLength={255}/>
          </div>

          <div className="form-group">
            <label htmlFor="job-company">Company</label>
            <input id="job-company" name="company" value={jobForm.company}
              onChange={changeJobField} required maxLength={255}/>
          </div>

          <div className="form-group">
            <label htmlFor="job-location">Location</label>
            <input id="job-location" name="location" value={jobForm.location}
              onChange={changeJobField} required maxLength={255}/>
          </div>

          <div className="form-group">
            <label htmlFor="job-description">Job description</label>
            <textarea id="job-description" name="description"
              value={jobForm.description} onChange={changeJobField}
              rows="7" required/>
          </div>

          <div className="form-group">
            <label htmlFor="job-application">Application URL (optional)</label>
            <input id="job-application" name="application_url" type="url"
              value={jobForm.application_url} onChange={changeJobField}
              placeholder="https://example.com/apply"/>
          </div>

          <div className="form-group">
            <label htmlFor="job-deadline">Application deadline (optional)</label>
            <input id="job-deadline" name="deadline" type="date"
              value={jobForm.deadline} onChange={changeJobField}/>
          </div>

          <div className="form-group">
            <label htmlFor="job-status">Publication status</label>
            <select id="job-status" name="status"
              value={jobForm.status} onChange={changeJobField}>
              <option value="draft">Save as draft</option>
              <option value="published">Publish job</option>
              <option value="closed">Close job</option>
            </select>
          </div>

          <button className="btn btn-primary" type="submit" disabled={jobSaving}>
            {jobSaving?'Saving…':editingJobId?'Update job':'Save job'}
          </button>
          {editingJobId&&<button className="btn btn-outline" type="button"
            onClick={cancelJobEdit} style={{marginLeft:'10px'}}>
            Cancel editing
          </button>}
        </form>
      </div>

      <div className="account-card" style={{marginTop:'32px'}}>
        <h2>{editingServiceId?'Edit service':'Create a service listing'}</h2>
        <form onSubmit={saveService}>
          <div className="form-group">
            <label htmlFor="service-title">Service title</label>
            <input id="service-title" name="title" value={serviceForm.title}
              onChange={changeServiceField} required maxLength={255}/>
          </div>
          <div className="form-group">
            <label htmlFor="service-category">Category</label>
            <select id="service-category" name="category"
              value={serviceForm.category} onChange={changeServiceField} required>
              <option>IT Support</option>
              <option>Web Development</option>
              <option>Graphic Design</option>
              <option>CCTV Installation</option>
              <option>Networking</option>
              <option>Digital Marketing</option>
              <option>Other</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="service-provider">Provider name</label>
            <input id="service-provider" name="provider" value={serviceForm.provider}
              onChange={changeServiceField} required maxLength={255}/>
          </div>
          <div className="form-group">
            <label htmlFor="service-location">Location</label>
            <input id="service-location" name="location" value={serviceForm.location}
              onChange={changeServiceField} required maxLength={255}/>
          </div>
          <div className="form-group">
            <label htmlFor="service-description">Description</label>
            <textarea id="service-description" name="description"
              value={serviceForm.description} onChange={changeServiceField}
              rows="6" required maxLength={16000}/>
          </div>
          <div className="form-group">
            <label htmlFor="service-price">Price or pricing details (optional)</label>
            <input id="service-price" name="price" value={serviceForm.price}
              onChange={changeServiceField} maxLength={100}
              placeholder="e.g. From MWK 25,000"/>
          </div>
          <div className="form-group">
            <label htmlFor="service-email">Contact email (optional)</label>
            <input id="service-email" name="contact_email" type="email"
              value={serviceForm.contact_email} onChange={changeServiceField}/>
          </div>
          <div className="form-group">
            <label htmlFor="service-phone">Contact phone (optional)</label>
            <input id="service-phone" name="contact_phone"
              value={serviceForm.contact_phone} onChange={changeServiceField}/>
          </div>
          <div className="form-group">
            <label htmlFor="service-image">Image URL (optional)</label>
            <input id="service-image" name="image_url" type="url"
              value={serviceForm.image_url} onChange={changeServiceField}
              placeholder="https://example.com/image.jpg"/>
          </div>
          <div className="form-group">
            <label htmlFor="service-status">Publication status</label>
            <select id="service-status" name="status"
              value={serviceForm.status} onChange={changeServiceField}>
              <option value="draft">Save as draft</option>
              <option value="published">Publish service</option>
              <option value="closed">Close service</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit" disabled={serviceSaving}>
            {serviceSaving?'Saving…':editingServiceId?'Update service':'Save service'}
          </button>
          {editingServiceId&&<button className="btn btn-outline" type="button"
            onClick={cancelServiceEdit} style={{marginLeft:'10px'}}>
            Cancel editing
          </button>}
        </form>
      </div>

      {serviceError&&<p role="alert" style={{color:'red',marginTop:'20px'}}>{serviceError}</p>}
      {serviceNotice&&<p role="status" style={{marginTop:'20px'}}>{serviceNotice}</p>}

      <div style={{marginTop:'40px'}}>
        <h2>Manage services</h2>
        {servicesLoading?<p>Loading services…</p>:services.length===0?
          <p>No services found. Create your first service above.</p>:
          services.map(service=><div className="category-card"
            key={service.$id} style={{marginBottom:'14px'}}>
            <h3>{service.title}</h3>
            <p>{service.category} · {service.provider} · {service.location} · <strong>{service.status}</strong></p>
            <p>{(service.description||'').slice(0,180)}
              {(service.description||'').length>180?'…':''}</p>
            <button className="btn btn-outline" type="button"
              onClick={()=>editService(service)}>Edit</button>
            <button className="btn btn-outline" type="button"
              onClick={()=>deleteService(service)} style={{marginLeft:'10px'}}>Delete</button>
          </div>)
        }
      </div>

      {jobError&&<p role="alert" style={{color:'red',marginTop:'20px'}}>{jobError}</p>}
      {jobNotice&&<p role="status" style={{marginTop:'20px'}}>{jobNotice}</p>}

      <div style={{marginTop:'40px'}}>
        <h2>Manage jobs</h2>
        {jobsLoading?<p>Loading jobs…</p>:jobs.length===0?
          <p>No jobs found. Create your first job above.</p>:
          jobs.map(job=><div className="category-card"
            key={job.$id} style={{marginBottom:'14px'}}>
            <h3>{job.title}</h3>
            <p>{job.company} · {job.location} · <strong>{job.status}</strong></p>
            <p>{(job.description||'').slice(0,180)}
              {(job.description||'').length>180?'…':''}</p>
            <button className="btn btn-outline" type="button"
              onClick={()=>editJob(job)}>Edit</button>
            <button className="btn btn-outline" type="button"
              onClick={()=>deleteJob(job)}
              style={{marginLeft:'10px'}}>Delete</button>
          </div>)
        }
      </div>

      {error&&<p role="alert" style={{color:'red',marginTop:'20px'}}>{error}</p>}
      {notice&&<p role="status" style={{marginTop:'20px'}}>{notice}</p>}

      <div style={{marginTop:'40px'}}>
        <h2>Manage articles</h2>
        {loading?<p>Loading articles…</p>:articles.length===0?
          <p>No articles found. Create your first article above.</p>:
          articles.map(article=><div className="category-card"
            key={article.$id} style={{marginBottom:'14px'}}>
            <h3>{article.title}</h3>
            <p>{article.category} · <strong>{article.status}</strong></p>
            <p>{(article.content||'').slice(0,180)}
              {(article.content||'').length>180?'…':''}</p>
            <button className="btn btn-outline" type="button"
              onClick={()=>editArticle(article)}>Edit</button>
            <button className="btn btn-outline" type="button"
              onClick={()=>deleteArticle(article)}
              style={{marginLeft:'10px'}}>Delete</button>
          </div>)
        }
      </div>

      {inboxError&&<p role="alert" style={{color:'red',marginTop:'20px'}}>{inboxError}</p>}

      <div style={{marginTop:'40px'}}>
        <h2>Contact Messages</h2>
        {messagesLoading?<p>Loading messages…</p>:messages.length===0?
          <p>No contact messages found.</p>:
          messages.map(message=><div className="category-card"
            key={message.$id} style={{marginBottom:'14px'}}>
            <h3>{message.subject||'No subject'}</h3>
            <p><strong>From:</strong> {message.name} · {message.email}</p>
            <p style={{whiteSpace:'pre-wrap'}}>{message.message}</p>
            <small>{message.created_at?new Date(message.created_at).toLocaleString():''}</small>
            <div style={{marginTop:'12px'}}>
              <button className="btn btn-outline" type="button"
                onClick={()=>deleteMessage(message)}>Delete message</button>
            </div>
          </div>)
        }
      </div>

      <div style={{marginTop:'40px'}}>
        <h2>Newsletter Subscribers</h2>
        {subscribersLoading?<p>Loading subscribers…</p>:subscribers.length===0?
          <p>No newsletter subscribers found.</p>:
          subscribers.map(subscriber=><div className="category-card"
            key={subscriber.$id} style={{marginBottom:'14px'}}>
            <h3>{subscriber.email}</h3>
            <p>Subscribed: {subscriber.created_at?new Date(subscriber.created_at).toLocaleString():'Date unavailable'}</p>
            <button className="btn btn-outline" type="button"
              onClick={()=>deleteSubscriber(subscriber)}>Remove subscriber</button>
          </div>)
        }
      </div>
    </div>
  </section>;
}
export default function App(){
  const [user,setUser]=useState(null);
  const [admin,setAdmin]=useState(false);
  const [loading,setLoading]=useState(true);

  async function refresh(){
    const currentUser=await getCurrentUser();
    setUser(currentUser);
    setAdmin(currentUser ? await isAdmin(currentUser) : false);
  }

  useEffect(()=>{refresh().finally(()=>setLoading(false))},[]);

  return <AuthContext.Provider value={{user,admin,refresh}}>
    <Header/>
    <main><Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/explore" element={<Explore/>}/>
      <Route path="/article/:id" element={<ArticleDetail/>}/>
      <Route path="/jobs" element={<Jobs/>}/>
      <Route path="/tools" element={<Tools/>}/>
      <Route path="/about" element={<About/>}/>
      <Route path="/contact" element={<Contact/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/account" element={loading?<div className="loading">Loading account…</div>:<Account/>}/>
      <Route path="/services" element={<Services/>}/>
      <Route path="/admin" element={loading?<div className="loading">Checking administrator access…</div>:<AdminDashboard/>}/>
      <Route path="*" element={<PageHero tag="NOT FOUND" title="Page not found" desc="The page you are looking for does not exist."/>}/>
    </Routes></main>
    <Footer/>
  </AuthContext.Provider>
}
