
                <html>
                <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                    <script src="https://cdn.tailwindcss.com"></script>
                    <script>
                        window.FontAwesomeConfig = {
                            autoReplaceSvg: 'nest', // Options: 'nest', 'remove', 'replace'
                        };
                    </script>
                    <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/js/all.min.js" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
                    <style>
                    </style>
                    <script>
                    tailwind.config = {
                    theme: {
                        extend: {
                        colors: {
                            primary: {"50":"#fafafa","100":"#f5f5f5","200":"#e5e5e5","300":"#d4d4d4","400":"#a3a3a3","500":"#737373","600":"#525252","700":"#404040","800":"#262626","900":"#171717","950":"#0a0a0a"}
                        }
                        }
                    }
                    }
                </script>
                </head>

                <body>
                        <div id="landing-page" class="w-full max-w-7xl mx-auto">

  <!-- Header -->
  <header id="header" class="w-full border-b border-neutral-200 bg-white sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
          <i class="fa-solid fa-house text-white text-sm"></i>
        </div>
        <span class="text-xl text-black tracking-tight">Roomly</span>
      </div>
      <nav class="hidden md:flex items-center gap-8">
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">How It Works</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">Features</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">About</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">FAQ</a>
      </nav>
      <div class="flex items-center gap-3">
        <button class="text-sm text-neutral-700 px-4 py-2 rounded-md border border-neutral-300 hover:bg-neutral-50">Log In</button>
        <button class="text-sm text-white bg-black px-4 py-2 rounded-md hover:bg-neutral-800">Sign Up Free</button>
      </div>
    </div>
  </header>

  <!-- Hero Section -->
  <section id="hero" class="w-full bg-white px-6 py-20 h-[640px] flex items-center">
    <div class="max-w-7xl mx-auto w-full grid grid-cols-2 gap-16 items-center">
      <div class="flex flex-col gap-6">
        <div class="inline-flex items-center gap-2 bg-neutral-100 text-neutral-700 text-xs px-3 py-1.5 rounded-full w-fit">
          <i class="fa-solid fa-bolt text-neutral-500"></i>
          MVP Now Live — Find Your Match
        </div>
        <h1 class="text-5xl text-black leading-tight">Find Your Perfect Roommate Match</h1>
        <p class="text-lg text-neutral-500 leading-relaxed">Roomly matches you with compatible roommates based on your budget, location, lifestyle, and habits — not just a vacant room.</p>
        <div class="flex items-center gap-4 mt-2">
          <button class="flex items-center gap-2 bg-black text-white text-sm px-6 py-3 rounded-lg hover:bg-neutral-800">
            <i class="fa-solid fa-user-plus"></i>
            Get Started Free
          </button>
          <button class="flex items-center gap-2 text-sm text-neutral-700 border border-neutral-300 px-6 py-3 rounded-lg hover:bg-neutral-50">
            <i class="fa-solid fa-play text-neutral-400"></i>
            See How It Works
          </button>
        </div>
        <div class="flex items-center gap-6 mt-4 pt-4 border-t border-neutral-100">
          <div class="flex items-center gap-2">
            <div class="flex -space-x-2">
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=101" class="w-7 h-7 rounded-full border-2 border-white bg-neutral-100"/>
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=202" class="w-7 h-7 rounded-full border-2 border-white bg-neutral-100"/>
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=303" class="w-7 h-7 rounded-full border-2 border-white bg-neutral-100"/>
            </div>
            <span class="text-xs text-neutral-500">12,000+ users matched</span>
          </div>
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <span class="text-xs text-neutral-500 ml-1">4.9/5 rating</span>
          </div>
        </div>
      </div>
      <div class="relative flex justify-center">
        <div class="w-80 bg-white border border-neutral-200 rounded-2xl shadow-xl p-5">
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs text-neutral-500 uppercase tracking-wide">Match Found</span>
            <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-1 rounded-full">94% Compatible</span>
          </div>
          <div class="flex flex-col items-center gap-3 mb-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-20 h-20 rounded-full bg-neutral-100 border border-neutral-200"/>
            <div class="text-center">
              <p class="text-base text-black">Alex Rivera</p>
              <p class="text-xs text-neutral-500">Brooklyn, New York</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 mb-4">
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Budget</p>
              <p class="text-sm text-black">$1,200/mo</p>
            </div>
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Move-in</p>
              <p class="text-sm text-black">Feb 2026</p>
            </div>
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Schedule</p>
              <p class="text-sm text-black">Night Owl</p>
            </div>
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Pets</p>
              <p class="text-sm text-black">Pet Friendly</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button class="flex-1 flex items-center justify-center gap-1.5 border border-neutral-300 rounded-lg py-2 text-sm text-neutral-600">
              <i class="fa-solid fa-xmark"></i> Pass
            </button>
            <button class="flex-1 flex items-center justify-center gap-1.5 bg-black text-white rounded-lg py-2 text-sm">
              <i class="fa-solid fa-handshake"></i> Connect
            </button>
          </div>
        </div>
        <!-- Floating badge -->
        <div class="absolute -top-4 -right-4 bg-black text-white text-xs px-3 py-2 rounded-xl shadow-lg flex items-center gap-1.5">
          <i class="fa-solid fa-bolt"></i> Super Match
        </div>
        <div class="absolute -bottom-4 -left-4 bg-white border border-neutral-200 text-xs px-3 py-2 rounded-xl shadow-lg flex items-center gap-1.5">
          <i class="fa-solid fa-comment text-neutral-500"></i>
          <span class="text-neutral-700">Chat unlocked!</span>
        </div>
      </div>
    </div>
  </section>

  <!-- How It Works -->
  <section id="how-it-works" class="w-full bg-neutral-50 px-6 py-20">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-2">The Process</p>
        <h2 class="text-3xl text-black">How Roomly Works</h2>
        <p class="text-neutral-500 mt-3 max-w-xl mx-auto text-sm">Four simple steps to find someone you'll actually want to live with.</p>
      </div>
      <div class="grid grid-cols-4 gap-8">
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-user-pen text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">1</div>
          <h3 class="text-sm text-black">Create Your Profile</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Sign up and tell us about yourself — your name, bio, and profile photo.</p>
        </div>
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-sliders text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">2</div>
          <h3 class="text-sm text-black">Set Preferences</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Define your budget, city, lifestyle habits, schedule, and dealbreakers.</p>
        </div>
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-magnifying-glass text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">3</div>
          <h3 class="text-sm text-black">Discover Matches</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Browse compatible profiles. Connect, shortlist, or pass on potential roommates.</p>
        </div>
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-comments text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">4</div>
          <h3 class="text-sm text-black">Chat & Decide</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">When both connect, chat unlocks. Real-time messaging with read receipts.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Features -->
  <section id="features" class="w-full bg-white px-6 py-20">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-2">Platform Features</p>
        <h2 class="text-3xl text-black">Everything You Need to Find the Right Fit</h2>
      </div>
      <div class="grid grid-cols-3 gap-6">
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-chart-bar text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Compatibility Algorithm</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Our matching engine scores compatibility on budget overlap, location, lifestyle habits, sleep schedules, and cleanliness preferences.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-bolt text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Super Match</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Send a high-priority signal to standout profiles. Super matches get surfaced first and notify the recipient immediately.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-bookmark text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Shortlist & Revisit</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Save profiles to your private shortlist and revisit anytime. No notification is sent to the other person.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-message text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Real-Time Chat</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">WebSocket-powered chat with typing indicators, read receipts, and unread counts — only available after mutual matching.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-brands fa-google text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Google OAuth</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Sign up or log in instantly with your Google account. No extra passwords needed.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-filter text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Advanced Discovery Filters</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Filter matches by city, budget range, move-in date, lifestyle tags, and more to zero in on the best fits.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Discovery Preview -->
  <section id="discovery-preview" class="w-full bg-neutral-50 px-6 py-20">
    <div class="max-w-7xl mx-auto grid grid-cols-2 gap-16 items-center">
      <div>
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-3">Discovery</p>
        <h2 class="text-3xl text-black mb-4">Browse Profiles, Take Action</h2>
        <p class="text-neutral-500 text-sm leading-relaxed mb-8">Swipe through compatible profiles. Connect when you're interested, shortlist to revisit later, or pass to keep the feed fresh. Mutual connects unlock the chat.</p>
        <div class="flex flex-col gap-4">
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <i class="fa-solid fa-handshake text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Connect</p>
              <p class="text-xs text-neutral-500">Signal interest. If they connect back, you're matched and chat opens.</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 bg-neutral-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <i class="fa-solid fa-bookmark text-neutral-700 text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Shortlist</p>
              <p class="text-xs text-neutral-500">Save privately for later. Zero pressure, no notification sent.</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 bg-neutral-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <i class="fa-solid fa-xmark text-neutral-700 text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Pass</p>
              <p class="text-xs text-neutral-500">Not a fit? Pass and they won't show up in your feed again.</p>
            </div>
          </div>
        </div>
      </div>
      <div class="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-sm text-black">Discover Roommates</h3>
          <div class="flex items-center gap-2">
            <button class="text-xs border border-neutral-200 rounded-lg px-3 py-1.5 text-neutral-600 flex items-center gap-1">
              <i class="fa-solid fa-filter text-neutral-400"></i> Filters
            </button>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <!-- Profile Card 1 -->
          <div class="flex items-center gap-4 border border-neutral-200 rounded-xl p-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=505" class="w-12 h-12 rounded-full bg-neutral-100"/>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <p class="text-sm text-black">Jordan Kim</p>
                <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full">91% Match</span>
              </div>
              <p class="text-xs text-neutral-500 mb-2">Austin, TX · $900–$1,100/mo · Early Bird</p>
              <div class="flex gap-1 flex-wrap">
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Non-smoker</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Pet Friendly</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Remote Worker</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center"><i class="fa-solid fa-handshake text-white text-xs"></i></button>
              <button class="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-bookmark text-neutral-600 text-xs"></i></button>
            </div>
          </div>
          <!-- Profile Card 2 -->
          <div class="flex items-center gap-4 border border-neutral-200 rounded-xl p-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=606" class="w-12 h-12 rounded-full bg-neutral-100"/>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <p class="text-sm text-black">Priya Sharma</p>
                <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full">88% Match</span>
              </div>
              <p class="text-xs text-neutral-500 mb-2">Chicago, IL · $1,000–$1,300/mo · Night Owl</p>
              <div class="flex gap-1 flex-wrap">
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Vegan</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">No Pets</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Student</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center"><i class="fa-solid fa-handshake text-white text-xs"></i></button>
              <button class="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-bookmark text-neutral-600 text-xs"></i></button>
            </div>
          </div>
          <!-- Profile Card 3 -->
          <div class="flex items-center gap-4 border border-neutral-200 rounded-xl p-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=707" class="w-12 h-12 rounded-full bg-neutral-100"/>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <p class="text-sm text-black">Marcus Lee</p>
                <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full">85% Match</span>
              </div>
              <p class="text-xs text-neutral-500 mb-2">Seattle, WA · $1,100–$1,500/mo · Flexible</p>
              <div class="flex gap-1 flex-wrap">
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Social</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Pet Friendly</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Employed</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center"><i class="fa-solid fa-handshake text-white text-xs"></i></button>
              <button class="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-bookmark text-neutral-600 text-xs"></i></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Chat Preview -->
  <section id="chat-preview" class="w-full bg-white px-6 py-20">
    <div class="max-w-7xl mx-auto grid grid-cols-2 gap-16 items-center">
      <div class="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
        <div class="flex border-b border-neutral-200" style="height:400px">
          <!-- Sidebar -->
          <div class="w-56 border-r border-neutral-200 flex flex-col">
            <div class="px-4 py-3 border-b border-neutral-100">
              <p class="text-xs text-neutral-700">Messages</p>
            </div>
            <div class="flex flex-col overflow-y-auto">
              <div class="flex items-center gap-3 px-4 py-3 bg-neutral-50 border-b border-neutral-100">
                <div class="relative">
                  <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-9 h-9 rounded-full bg-neutral-100"/>
                  <div class="absolute bottom-0 right-0 w-2.5 h-2.5 bg-black rounded-full border-2 border-white"></div>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-xs text-black">Alex Rivera</p>
                  <p class="text-xs text-neutral-400 truncate">Sounds great! When...</p>
                </div>
                <div class="flex flex-col items-end gap-1">
                  <span class="text-xs text-neutral-400">2m</span>
                  <span class="w-4 h-4 bg-black text-white text-xs rounded-full flex items-center justify-center">2</span>
                </div>
              </div>
              <div class="flex items-center gap-3 px-4 py-3 border-b border-neutral-100">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=505" class="w-9 h-9 rounded-full bg-neutral-100"/>
                <div class="flex-1 min-w-0">
                  <p class="text-xs text-black">Jordan Kim</p>
                  <p class="text-xs text-neutral-400 truncate">Hey! I saw your profile...</p>
                </div>
                <span class="text-xs text-neutral-400">1h</span>
              </div>
              <div class="flex items-center gap-3 px-4 py-3 border-b border-neutral-100">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=606" class="w-9 h-9 rounded-full bg-neutral-100"/>
                <div class="flex-1 min-w-0">
                  <p class="text-xs text-black">Priya Sharma</p>
                  <p class="text-xs text-neutral-400 truncate">I'm looking for Feb 2026</p>
                </div>
                <span class="text-xs text-neutral-400">3h</span>
              </div>
            </div>
          </div>
          <!-- Chat Window -->
          <div class="flex-1 flex flex-col">
            <div class="flex items-center gap-3 px-4 py-3 border-b border-neutral-100">
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-8 h-8 rounded-full bg-neutral-100"/>
              <div>
                <p class="text-xs text-black">Alex Rivera</p>
                <p class="text-xs text-neutral-400">Online now</p>
              </div>
            </div>
            <div class="flex-1 flex flex-col gap-3 px-4 py-4 overflow-y-auto">
              <div class="flex gap-2">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-6 h-6 rounded-full bg-neutral-100 shrink-0 mt-1"/>
                <div class="bg-neutral-100 rounded-2xl rounded-tl-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-neutral-700">Hey! Loved your profile. Are you still looking for a place in Brooklyn?</p>
                  <p class="text-xs text-neutral-400 mt-1">10:14 AM</p>
                </div>
              </div>
              <div class="flex gap-2 justify-end">
                <div class="bg-black rounded-2xl rounded-tr-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-white">Yes! I'm targeting March 2026. My budget is around $1,200. What about you?</p>
                  <div class="flex items-center justify-end gap-1 mt-1">
                    <p class="text-xs text-neutral-400">10:16 AM</p>
                    <i class="fa-solid fa-check-double text-neutral-400 text-xs"></i>
                  </div>
                </div>
              </div>
              <div class="flex gap-2">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-6 h-6 rounded-full bg-neutral-100 shrink-0 mt-1"/>
                <div class="bg-neutral-100 rounded-2xl rounded-tl-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-neutral-700">Perfect! Same budget range. I work remotely so schedule flexibility is key.</p>
                  <p class="text-xs text-neutral-400 mt-1">10:17 AM</p>
                </div>
              </div>
              <div class="flex gap-2">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-6 h-6 rounded-full bg-neutral-100 shrink-0 mt-1"/>
                <div class="bg-neutral-100 rounded-2xl rounded-tl-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-neutral-500 italic">Alex is typing...</p>
                </div>
              </div>
            </div>
            <div class="px-4 py-3 border-t border-neutral-100 flex items-center gap-2">
              <input type="text" placeholder="Type a message..." class="flex-1 text-xs border border-neutral-200 rounded-lg px-3 py-2 outline-none"/>
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <i class="fa-solid fa-paper-plane text-white text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div>
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-3">Real-Time Chat</p>
        <h2 class="text-3xl text-black mb-4">Chat Opens When You Both Connect</h2>
        <p class="text-neutral-500 text-sm leading-relaxed mb-8">No awkward cold messages — chat is unlocked only after mutual interest. Powered by WebSockets for instant delivery.</p>
        <div class="flex flex-col gap-4">
          <div class="flex items-center gap-3 bg-neutral-50 rounded-xl p-4">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0">
              <i class="fa-solid fa-wifi text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">WebSocket Powered</p>
              <p class="text-xs text-neutral-500">Instant delivery with live typing indicators and presence status.</p>
            </div>
          </div>
          <div class="flex items-center gap-3 bg-neutral-50 rounded-xl p-4">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0">
              <i class="fa-solid fa-check-double text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Read Receipts</p>
              <p class="text-xs text-neutral-500">Know when your message has been seen. Auto-marked on message load.</p>
            </div>
          </div>
          <div class="flex items-center gap-3 bg-neutral-50 rounded-xl p-4">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0">
              <i class="fa-solid fa-bell text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Unread Counts</p>
              <p class="text-xs text-neutral-500">Badge indicators keep you updated across all your active conversations.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Testimonials -->
  <section id="testimonials" class="w-full bg-neutral-50 px-6 py-20">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-2">Stories</p>
        <h2 class="text-3xl text-black">Roommates Found Through Roomly</h2>
      </div>
      <div class="grid grid-cols-3 gap-6">
        <div class="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col gap-4">
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
          </div>
          <p class="text-sm text-neutral-600 leading-relaxed">"Found my roommate in less than a week. The compatibility score was spot on — we have the same sleep schedule and budget. Couldn't be happier."</p>
          <div class="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=808" class="w-9 h-9 rounded-full bg-neutral-100"/>
            <div>
              <p class="text-sm text-black">Sarah Chen</p>
              <p class="text-xs text-neutral-400">San Francisco, CA</p>
            </div>
          </div>
        </div>
        <div class="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col gap-4">
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
          </div>
          <p class="text-sm text-neutral-600 leading-relaxed">"The chat feature made it so easy to get to know my potential roommate before committing. The mutual connect requirement felt really respectful."</p>
          <div class="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=909" class="w-9 h-9 rounded-full bg-neutral-100"/>
            <div>
              <p class="text-sm text-black">David Park</p>
              <p class="text-xs text-neutral-400">New York, NY</p>
            </div>
          </div>
        </div>
        <div class="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col gap-4">
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-regular fa-star text-neutral-400 text-xs"></i>
          </div>
          <p class="text-sm text-neutral-600 leading-relaxed">"Super Match helped me get noticed by my top pick. We matched within hours. Moving in together next month. Roomly actually works."</p>
          <div class="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=1010" class="w-9 h-9 rounded-full bg-neutral-100"/>
            <div>
              <p class="text-sm text-black">Lena Torres</p>
              <p class="text-xs text-neutral-400">Austin, TX</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section id="cta" class="w-full bg-black px-6 py-20">
    <div class="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
      <div class="w-14 h-14 bg-white rounded-2xl flex items-center justify-center">
        <i class="fa-solid fa-house text-black text-xl"></i>
      </div>
      <h2 class="text-4xl text-white">Ready to Find Your Roommate?</h2>
      <p class="text-neutral-400 text-sm leading-relaxed max-w-lg">Join thousands of people already using Roomly to find compatible, trustworthy roommates. Create your profile today — it's free.</p>
      <div class="flex items-center gap-4 mt-2">
        <button class="flex items-center gap-2 bg-white text-black text-sm px-6 py-3 rounded-lg hover:bg-neutral-100">
          <i class="fa-solid fa-user-plus"></i>
          Create Free Account
        </button>
        <button class="flex items-center gap-2 text-sm text-neutral-300 border border-neutral-700 px-6 py-3 rounded-lg hover:border-neutral-500">
          <i class="fa-brands fa-google"></i>
          Continue with Google
        </button>
      </div>
      <p class="text-xs text-neutral-600 mt-2">No credit card required · Takes 2 minutes to set up</p>
    </div>
  </section>

  <!-- Footer -->
  <footer id="footer" class="w-full bg-white border-t border-neutral-200 px-6 py-12">
    <div class="max-w-7xl mx-auto grid grid-cols-4 gap-10">
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 bg-black rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-house text-white text-xs"></i>
          </div>
          <span class="text-base text-black">Roomly</span>
        </div>
        <p class="text-xs text-neutral-500 leading-relaxed">The roommate matching platform built around compatibility, not just vacancy.</p>
        <div class="flex items-center gap-3 mt-2">
          <a href="#" class="w-8 h-8 border border-neutral-200 rounded-lg flex items-center justify-center text-neutral-500 hover:border-neutral-400">
            <i class="fa-brands fa-twitter text-xs"></i>
          </a>
          <a href="#" class="w-8 h-8 border border-neutral-200 rounded-lg flex items-center justify-center text-neutral-500 hover:border-neutral-400">
            <i class="fa-brands fa-instagram text-xs"></i>
          </a>
          <a href="#" class="w-8 h-8 border border-neutral-200 rounded-lg flex items-center justify-center text-neutral-500 hover:border-neutral-400">
            <i class="fa-brands fa-linkedin text-xs"></i>
          </a>
        </div>
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-xs text-black uppercase tracking-wide">Product</p>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">How It Works</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Features</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Discovery</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Messaging</a>
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-xs text-black uppercase tracking-wide">Company</p>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">About</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Blog</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Careers</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Contact</a>
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-xs text-black uppercase tracking-wide">Legal</p>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Privacy Policy</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Terms of Service</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Cookie Policy</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Community Guidelines</a>
      </div>
    </div>
    <div class="max-w-7xl mx-auto mt-10 pt-6 border-t border-neutral-100 flex items-center justify-between">
      <p class="text-xs text-neutral-400">© 2026 Roomly. All rights reserved.</p>
      <p class="text-xs text-neutral-400">Built for the roommate matching generation.</p>
    </div>
  </footer>

</div>
                        </body>
                        </html>
                        



              <html class="">
                
  <head>
    
  <script src="https://cdn.jsdelivr.net/npm/apexcharts"></script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
      window.FontAwesomeConfig = {
          autoReplaceSvg: 'nest', // Options: 'nest', 'remove', 'replace'
      };
  </script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/js/all.min.js" crossorigin="anonymous" referrerpolicy="no-referrer"></script>

    
<style>
  * {
    font-family: "{{font}}", sans-serif;
  }

  ::-webkit-scrollbar {
    display: none;
  }
</style>

    
<style>
  .highlighted-section {
    outline: 2px solid #3F20FB;
    background-color: rgba(63, 32, 251, 0.1);
  }

  .edit-button {
    position: absolute;
    z-index: 1000;
  }
</style>

    
<style>
   :root {
          /* Base colors */
          --color-base: #ffffff;
          --color-base-50: #f9fafb;
          --color-base-100: #f3f4f6;
          --color-base-200: #e5e7eb;
          --color-base-300: #d1d5db;
          --color-base-400: #9ca3af;
          --color-base-500: #6b7280;
          --color-base-600: #4b5563;  
          --color-base-700: #374151;
          --color-base-800: #1f2937;  
          --color-base-900: #111827;
          --color-base-content: #1f2937;

          /* Primary colors */
          --color-primary: #3b82f6;
          --color-primary-50: #eff6ff;
          --color-primary-100: #dbeafe;
          --color-primary-200: #bfdbfe;
          --color-primary-300: #93c5fd;
          --color-primary-400: #60a5fa;
          --color-primary-500: #3b82f6;
          --color-primary-600: #2563eb;
          --color-primary-700: #1d4ed8;
          --color-primary-800: #1e40af;
          --color-primary-900: #1e3a8a;
          --color-primary-focus: #2563eb;
          --color-primary-content: #ffffff;

          /* Secondary colors */
          --color-secondary: #8b5cf6;
          --color-secondary-50: #f5f3ff;
          --color-secondary-100: #ede9fe;
          --color-secondary-200: #ddd6fe;
          --color-secondary-300: #c4b5fd;
          --color-secondary-400: #a78bfa;
          --color-secondary-500: #8b5cf6;
          --color-secondary-600: #7c3aed;
          --color-secondary-700: #6d28d9;
          --color-secondary-800: #5b21b6;
          --color-secondary-900: #4c1d95;
          --color-secondary-focus: #7c3aed;
          --color-secondary-content: #ffffff;

          /* Accent colors */
          --color-accent: #f472b6;
          --color-accent-50: #fdf2f8;
          --color-accent-100: #fce7f3;
          --color-accent-200: #fbcfe8;
          --color-accent-300: #f9a8d4;
          --color-accent-400: #f472b6;
          --color-accent-500: #ec4899;
          --color-accent-600: #db2777;
          --color-accent-700: #be185d;
          --color-accent-800: #9d174d;
          --color-accent-900: #831843;
          --color-accent-focus: #db2777;
          --color-accent-content: #ffffff;

          /* Neutral colors */
          --color-neutral: #6b7280;
          --color-neutral-50: #f9fafb;
          --color-neutral-100: #f3f4f6;
          --color-neutral-200: #e5e7eb;
          --color-neutral-300: #d1d5db;
          --color-neutral-400: #9ca3af;
          --color-neutral-500: #6b7280;
          --color-neutral-600: #4b5563;
          --color-neutral-700: #374151;
          --color-neutral-800: #1f2937;
          --color-neutral-900: #111827;
          --color-neutral-focus: #4b5563;
          --color-neutral-content: #ffffff;

          /* Info colors */
          --color-info: #3b82f6;
          --color-info-50: #eff6ff;
          --color-info-100: #dbeafe;
          --color-info-200: #bfdbfe;
          --color-info-300: #93c5fd;
          --color-info-400: #60a5fa;
          --color-info-500: #3b82f6;
          --color-info-600: #2563eb;
          --color-info-700: #1d4ed8;
          --color-info-800: #1e40af;
          --color-info-900: #1e3a8a;
          --color-info-focus: #2563eb;
          --color-info-content: #ffffff;

          /* Success colors */
          --color-success: #10b981;
          --color-success-50: #ecfdf5;
          --color-success-100: #d1fae5;
          --color-success-200: #a7f3d0;
          --color-success-300: #6ee7b7;
          --color-success-400: #34d399;
          --color-success-500: #10b981;
          --color-success-600: #059669;
          --color-success-700: #047857;
          --color-success-800: #065f46;
          --color-success-900: #064e3b;
          --color-success-focus: #059669;
          --color-success-content: #ffffff;

          /* Warning colors */
          --color-warning: #f59e0b;
          --color-warning-50: #fffbeb;
          --color-warning-100: #fef3c7;
          --color-warning-200: #fde68a;
          --color-warning-300: #fcd34d;
          --color-warning-400: #fbbf24;
          --color-warning-500: #f59e0b;
          --color-warning-600: #d97706;
          --color-warning-700: #b45309;
          --color-warning-800: #92400e;
          --color-warning-900: #78350f;
          --color-warning-focus: #d97706;
          --color-warning-content: #ffffff;

          /* Error colors */
          --color-error: #ef4444;
          --color-error-50: #fef2f2;
          --color-error-100: #fee2e2;
          --color-error-200: #fecaca;
          --color-error-300: #fca5a5;
          --color-error-400: #f87171;
          --color-error-500: #ef4444;
          --color-error-600: #dc2626;
          --color-error-700: #b91c1c;
          --color-error-800: #991b1b;
          --color-error-900: #7f1d1d;
          --color-error-focus: #dc2626;
          --color-error-content: #ffffff;
        }
</style>

    
<style>
/* Dark theme */
        .dark {
          /* Base colors */
          --color-base: #1f2937;
          --color-base-50: #111827;
          --color-base-100: #1f2937;
          --color-base-200: #374151;
          --color-base-300: #4b5563;
          --color-base-400: #6b7280;
          --color-base-500: #9ca3af;
          --color-base-600: #d1d5db;
          --color-base-700: #e5e7eb;
          --color-base-800: #f3f4f6;
          --color-base-900: #f9fafb;
          --color-base-content: #f9fafb;

          /* Primary colors */
          --color-primary: #60a5fa;
          --color-primary-50: #1e3a8a;
          --color-primary-100: #1e40af;
          --color-primary-200: #1d4ed8;
          --color-primary-300: #2563eb;
          --color-primary-400: #3b82f6;
          --color-primary-500: #60a5fa;
          --color-primary-600: #93c5fd;
          --color-primary-700: #bfdbfe;
          --color-primary-800: #dbeafe;
          --color-primary-900: #eff6ff;
          --color-primary-focus: #3b82f6;
          --color-primary-content: #1f2937;

          /* Secondary colors */
          --color-secondary: #a78bfa;
          --color-secondary-50: #4c1d95;
          --color-secondary-100: #5b21b6;
          --color-secondary-200: #6d28d9;
          --color-secondary-300: #7c3aed;
          --color-secondary-400: #8b5cf6;
          --color-secondary-500: #a78bfa;
          --color-secondary-600: #c4b5fd;
          --color-secondary-700: #ddd6fe;
          --color-secondary-800: #ede9fe;
          --color-secondary-900: #f5f3ff;
          --color-secondary-focus: #8b5cf6;
          --color-secondary-content: #1f2937;

          /* Accent colors */
          --color-accent: #f472b6;
          --color-accent-50: #831843;
          --color-accent-100: #9d174d;
          --color-accent-200: #be185d;
          --color-accent-300: #db2777;
          --color-accent-400: #ec4899;
          --color-accent-500: #f472b6;
          --color-accent-600: #f9a8d4;
          --color-accent-700: #fbcfe8;
          --color-accent-800: #fce7f3;
          --color-accent-900: #fdf2f8;
          --color-accent-focus: #ec4899;
          --color-accent-content: #1f2937;

          /* Neutral colors remain the same as light theme */

          /* Info colors */
          --color-info: #60a5fa;
          --color-info-50: #1e3a8a;
          --color-info-100: #1e40af;
          --color-info-200: #1d4ed8;
          --color-info-300: #2563eb;
          --color-info-400: #3b82f6;
          --color-info-500: #60a5fa;
          --color-info-600: #93c5fd;
          --color-info-700: #bfdbfe;
          --color-info-800: #dbeafe;
          --color-info-900: #eff6ff;
          --color-info-focus: #3b82f6;
          --color-info-content: #1f2937;

          /* Success colors */
          --color-success: #34d399;
          --color-success-50: #064e3b;
          --color-success-100: #065f46;
          --color-success-200: #047857;
          --color-success-300: #059669;
          --color-success-400: #10b981;
          --color-success-500: #34d399;
          --color-success-600: #6ee7b7;
          --color-success-700: #a7f3d0;
          --color-success-800: #d1fae5;
          --color-success-900: #ecfdf5;
          --color-success-focus: #10b981;
          --color-success-content: #1f2937;

          /* Warning colors */
          --color-warning: #fbbf24;
          --color-warning-50: #78350f;
          --color-warning-100: #92400e;
          --color-warning-200: #b45309;
          --color-warning-300: #d97706;
          --color-warning-400: #f59e0b;
          --color-warning-500: #fbbf24;
          --color-warning-600: #fcd34d;
          --color-warning-700: #fde68a;
          --color-warning-800: #fef3c7;
          --color-warning-900: #fffbeb;
          --color-warning-focus: #f59e0b;
          --color-warning-content: #1f2937;

          /* Error colors */
          --color-error: #f87171;
          --color-error-50: #7f1d1d;
          --color-error-100: #991b1b;
          --color-error-200: #b91c1c;
          --color-error-300: #dc2626;
          --color-error-400: #ef4444;
          --color-error-500: #f87171;
          --color-error-600: #fca5a5;
          --color-error-700: #fecaca;
          --color-error-800: #fee2e2;
          --color-error-900: #fef2f2;
          --color-error-focus: #ef4444;
          --color-error-content: #1f2937;
        }
</style>

    
  <script>
        tailwind.config = {
            theme: {
              extend: {
                colors: {
                ...{"transparent":"transparent","current":"currentColor","black":"#000000","white":"#ffffff","gray":{"50":"#f9fafb","100":"#f3f4f6","200":"#e5e7eb","300":"#d1d5db","400":"#9ca3af","500":"#6b7280","600":"#4b5563","700":"#374151","800":"#1f2937","900":"#111827"},"red":{"50":"#fef2f2","100":"#fee2e2","200":"#fecaca","300":"#fca5a5","400":"#f87171","500":"#ef4444","600":"#dc2626","700":"#b91c1c","800":"#991b1b","900":"#7f1d1d"},"yellow":{"50":"#fffbeb","100":"#fef3c7","200":"#fde68a","300":"#fcd34d","400":"#fbbf24","500":"#f59e0b","600":"#d97706","700":"#b45309","800":"#92400e","900":"#78350f"},"green":{"50":"#ecfdf5","100":"#d1fae5","200":"#a7f3d0","300":"#6ee7b7","400":"#34d399","500":"#10b981","600":"#059669","700":"#047857","800":"#065f46","900":"#064e3b"},"blue":{"50":"#eff6ff","100":"#dbeafe","200":"#bfdbfe","300":"#93c5fd","400":"#60a5fa","500":"#3b82f6","600":"#2563eb","700":"#1d4ed8","800":"#1e40af","900":"#1e3a8a"},"indigo":{"50":"#eef2ff","100":"#e0e7ff","200":"#c7d2fe","300":"#a5b4fc","400":"#818cf8","500":"#6366f1","600":"#4f46e5","700":"#4338ca","800":"#3730a3","900":"#312e81"},"purple":{"50":"#f5f3ff","100":"#ede9fe","200":"#ddd6fe","300":"#c4b5fd","400":"#a78bfa","500":"#8b5cf6","600":"#7c3aed","700":"#6d28d9","800":"#5b21b6","900":"#4c1d95"},"pink":{"50":"#fdf2f8","100":"#fce7f3","200":"#fbcfe8","300":"#f9a8d4","400":"#f472b6","500":"#ec4899","600":"#db2777","700":"#be185d","800":"#9d174d","900":"#831843"}},
                ...{"primary":{"50":"var(--color-primary-50)","100":"var(--color-primary-100)","200":"var(--color-primary-200)","300":"var(--color-primary-300)","400":"var(--color-primary-400)","500":"var(--color-primary-500)","600":"var(--color-primary-600)","700":"var(--color-primary-700)","800":"var(--color-primary-800)","900":"var(--color-primary-900)","DEFAULT":"var(--color-primary)","focus":"var(--color-primary-focus)","content":"var(--color-primary-content)"},"secondary":{"50":"var(--color-secondary-50)","100":"var(--color-secondary-100)","200":"var(--color-secondary-200)","300":"var(--color-secondary-300)","400":"var(--color-secondary-400)","500":"var(--color-secondary-500)","600":"var(--color-secondary-600)","700":"var(--color-secondary-700)","800":"var(--color-secondary-800)","900":"var(--color-secondary-900)","DEFAULT":"var(--color-secondary)","focus":"var(--color-secondary-focus)","content":"var(--color-secondary-content)"},"accent":{"50":"var(--color-accent-50)","100":"var(--color-accent-100)","200":"var(--color-accent-200)","300":"var(--color-accent-300)","400":"var(--color-accent-400)","500":"var(--color-accent-500)","600":"var(--color-accent-600)","700":"var(--color-accent-700)","800":"var(--color-accent-800)","900":"var(--color-accent-900)","DEFAULT":"var(--color-accent)","focus":"var(--color-accent-focus)","content":"var(--color-accent-content)"},"neutral":{"50":"var(--color-neutral-50)","100":"var(--color-neutral-100)","200":"var(--color-neutral-200)","300":"var(--color-neutral-300)","400":"var(--color-neutral-400)","500":"var(--color-neutral-500)","600":"var(--color-neutral-600)","700":"var(--color-neutral-700)","800":"var(--color-neutral-800)","900":"var(--color-neutral-900)","DEFAULT":"var(--color-neutral)","focus":"var(--color-neutral-focus)","content":"var(--color-neutral-content)"},"info":{"50":"var(--color-info-50)","100":"var(--color-info-100)","200":"var(--color-info-200)","300":"var(--color-info-300)","400":"var(--color-info-400)","500":"var(--color-info-500)","600":"var(--color-info-600)","700":"var(--color-info-700)","800":"var(--color-info-800)","900":"var(--color-info-900)","DEFAULT":"var(--color-info)","focus":"var(--color-info-focus)","content":"var(--color-info-content)"},"success":{"50":"var(--color-success-50)","100":"var(--color-success-100)","200":"var(--color-success-200)","300":"var(--color-success-300)","400":"var(--color-success-400)","500":"var(--color-success-500)","600":"var(--color-success-600)","700":"var(--color-success-700)","800":"var(--color-success-800)","900":"var(--color-success-900)","DEFAULT":"var(--color-success)","focus":"var(--color-success-focus)","content":"var(--color-success-content)"},"warning":{"50":"var(--color-warning-50)","100":"var(--color-warning-100)","200":"var(--color-warning-200)","300":"var(--color-warning-300)","400":"var(--color-warning-400)","500":"var(--color-warning-500)","600":"var(--color-warning-600)","700":"var(--color-warning-700)","800":"var(--color-warning-800)","900":"var(--color-warning-900)","DEFAULT":"var(--color-warning)","focus":"var(--color-warning-focus)","content":"var(--color-warning-content)"},"error":{"50":"var(--color-error-50)","100":"var(--color-error-100)","200":"var(--color-error-200)","300":"var(--color-error-300)","400":"var(--color-error-400)","500":"var(--color-error-500)","600":"var(--color-error-600)","700":"var(--color-error-700)","800":"var(--color-error-800)","900":"var(--color-error-900)","DEFAULT":"var(--color-error)","focus":"var(--color-error-focus)","content":"var(--color-error-content)"},"danger":{"50":"var(--color-error-50)","100":"var(--color-error-100)","200":"var(--color-error-200)","300":"var(--color-error-300)","400":"var(--color-error-400)","500":"var(--color-error-500)","600":"var(--color-error-600)","700":"var(--color-error-700)","800":"var(--color-error-800)","900":"var(--color-error-900)","DEFAULT":"var(--color-error)","focus":"var(--color-error-focus)","content":"var(--color-error-content)"},"failure":{"50":"var(--color-error-50)","100":"var(--color-error-100)","200":"var(--color-error-200)","300":"var(--color-error-300)","400":"var(--color-error-400)","500":"var(--color-error-500)","600":"var(--color-error-600)","700":"var(--color-error-700)","800":"var(--color-error-800)","900":"var(--color-error-900)","DEFAULT":"var(--color-error)","focus":"var(--color-error-focus)","content":"var(--color-error-content)"}},
                },
              },
            },
            variants: {
              extend: {
                backgroundColor: ['active', 'group-hover'],
                textColor: ['active', 'group-hover'],
              },
            },
            plugins: [],
          };
  </script>

  </head>

                <body class="h-full text-base-content">
                  <div id="discover-page" class="w-full max-w-7xl mx-auto">

  <!-- Header -->
  <header id="header" class="w-full border-b border-neutral-200 bg-white sticky top-0 z-50">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script>
        window.FontAwesomeConfig = {
          autoReplaceSvg: 'nest'
        };
      </script>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/js/all.min.js" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
    <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
          <i class="fa-solid fa-house text-white text-sm"></i>
        </div>
        <span class="text-xl text-black tracking-tight">Roomly</span>
      </div>
      <nav class="hidden md:flex items-center gap-8">
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">How It Works</a>
        <a href="#" class="text-sm text-black border-b border-black pb-0.5 transition-colors">Discover</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">Messages</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">Shortlist</a>
      </nav>
      <div class="flex items-center gap-3">
        <button class="relative w-9 h-9 border border-neutral-200 rounded-full flex items-center justify-center hover:bg-neutral-50">
          <i class="fa-solid fa-bell text-neutral-600 text-sm"></i>
          <span class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-black text-white text-xs rounded-full flex items-center justify-center">3</span>
        </button>
        <div class="flex items-center gap-2 border border-neutral-200 rounded-full px-3 py-1.5 hover:bg-neutral-50 cursor-pointer">
          <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=321" class="w-6 h-6 rounded-full bg-neutral-100"/>
          <span class="text-sm text-neutral-700">My Profile</span>
          <i class="fa-solid fa-chevron-down text-neutral-400 text-xs"></i>
        </div>
      </div>
    </div>
  </header>

  <!-- Sub-Navigation Filter Bar -->
  <div id="filter-bar" class="w-full bg-white border-b border-neutral-200 px-6 py-3 sticky top-[65px] z-40">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-xs text-neutral-500 mr-2">Filter by:</span>
        <button class="flex items-center gap-2 text-sm text-neutral-700 border border-neutral-300 rounded-lg px-4 py-2 hover:bg-neutral-50 hover:border-neutral-400 transition-all">
          <i class="fa-solid fa-dollar-sign text-neutral-400 text-xs"></i>
          Budget
          <i class="fa-solid fa-chevron-down text-neutral-400 text-xs"></i>
        </button>
        <button class="flex items-center gap-2 text-sm text-neutral-700 border border-neutral-300 rounded-lg px-4 py-2 hover:bg-neutral-50 hover:border-neutral-400 transition-all">
          <i class="fa-solid fa-location-dot text-neutral-400 text-xs"></i>
          Location
          <i class="fa-solid fa-chevron-down text-neutral-400 text-xs"></i>
        </button>
        <button class="flex items-center gap-2 text-sm text-neutral-700 border border-neutral-300 rounded-lg px-4 py-2 hover:bg-neutral-50 hover:border-neutral-400 transition-all">
          <i class="fa-solid fa-leaf text-neutral-400 text-xs"></i>
          Lifestyle
          <i class="fa-solid fa-chevron-down text-neutral-400 text-xs"></i>
        </button>
        <div class="h-5 w-px bg-neutral-200 mx-2"></div>
        <span class="text-xs text-neutral-400">Showing <span class="text-neutral-700">47 matches</span> near New York, NY</span>
      </div>
      <div class="flex items-center gap-2">
        <button class="flex items-center gap-2 text-sm text-neutral-700 border border-neutral-300 rounded-lg px-3 py-2 hover:bg-neutral-50 hover:border-neutral-400 transition-all">
          <i class="fa-solid fa-sliders text-neutral-500 text-xs"></i>
          More Filters
        </button>
        <div class="h-5 w-px bg-neutral-200 mx-1"></div>
        <div class="flex items-center border border-neutral-200 rounded-lg overflow-hidden">
          <button class="px-3 py-2 bg-black text-white">
            <i class="fa-solid fa-layer-group text-xs"></i>
          </button>
          <button class="px-3 py-2 text-neutral-500 hover:bg-neutral-50">
            <i class="fa-solid fa-list text-xs"></i>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Main Discovery Area -->
  <main id="discovery-main" class="w-full bg-neutral-50 px-6 py-12">
    <div class="max-w-7xl mx-auto flex gap-8 items-start">

      <!-- Left Sidebar — Match Queue -->
      <div id="match-queue" class="w-64 shrink-0 flex flex-col gap-4">
        <div class="flex items-center justify-between mb-1">
          <p class="text-xs text-neutral-500 uppercase tracking-widest">Up Next</p>
          <span class="text-xs text-neutral-400">12 remaining</span>
        </div>
        <!-- Queue Item 1 -->
        <div class="bg-white border border-neutral-200 rounded-xl p-3 flex items-center gap-3 hover:border-neutral-400 transition-all cursor-pointer">
          <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=505" class="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200"/>
          <div class="flex-1 min-w-0">
            <p class="text-sm text-black">Jordan, 27</p>
            <p class="text-xs text-neutral-400 truncate">Austin, TX</p>
          </div>
          <span class="text-xs bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded-full shrink-0">91%</span>
        </div>
        <!-- Queue Item 2 -->
        <div class="bg-white border border-neutral-200 rounded-xl p-3 flex items-center gap-3 hover:border-neutral-400 transition-all cursor-pointer">
          <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=606" class="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200"/>
          <div class="flex-1 min-w-0">
            <p class="text-sm text-black">Priya, 25</p>
            <p class="text-xs text-neutral-400 truncate">Chicago, IL</p>
          </div>
          <span class="text-xs bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded-full shrink-0">88%</span>
        </div>
        <!-- Queue Item 3 -->
        <div class="bg-white border border-neutral-200 rounded-xl p-3 flex items-center gap-3 hover:border-neutral-400 transition-all cursor-pointer">
          <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=707" class="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200"/>
          <div class="flex-1 min-w-0">
            <p class="text-sm text-black">Marcus, 29</p>
            <p class="text-xs text-neutral-400 truncate">Seattle, WA</p>
          </div>
          <span class="text-xs bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded-full shrink-0">85%</span>
        </div>
        <!-- Queue Item 4 -->
        <div class="bg-white border border-neutral-200 rounded-xl p-3 flex items-center gap-3 hover:border-neutral-400 transition-all cursor-pointer">
          <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=808" class="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200"/>
          <div class="flex-1 min-w-0">
            <p class="text-sm text-black">Sarah, 26</p>
            <p class="text-xs text-neutral-400 truncate">Los Angeles, CA</p>
          </div>
          <span class="text-xs bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded-full shrink-0">83%</span>
        </div>
        <!-- Queue Item 5 -->
        <div class="bg-white border border-neutral-200 rounded-xl p-3 flex items-center gap-3 hover:border-neutral-400 transition-all cursor-pointer">
          <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=999" class="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200"/>
          <div class="flex-1 min-w-0">
            <p class="text-sm text-black">Nadia, 23</p>
            <p class="text-xs text-neutral-400 truncate">Boston, MA</p>
          </div>
          <span class="text-xs bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded-full shrink-0">80%</span>
        </div>

        <div class="mt-4 border-t border-neutral-200 pt-4">
          <p class="text-xs text-neutral-500 uppercase tracking-widest mb-3">Your Activity</p>
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-handshake text-neutral-500 text-xs w-4"></i>
                <span class="text-xs text-neutral-600">Connected</span>
              </div>
              <span class="text-xs text-black">8</span>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-bookmark text-neutral-500 text-xs w-4"></i>
                <span class="text-xs text-neutral-600">Shortlisted</span>
              </div>
              <span class="text-xs text-black">14</span>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <i class="fa-solid fa-xmark text-neutral-500 text-xs w-4"></i>
                <span class="text-xs text-neutral-600">Passed</span>
              </div>
              <span class="text-xs text-black">23</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Center — Profile Card Stack -->
      <div id="card-stack" class="flex-1 flex flex-col items-center">

        <!-- Progress Indicator -->
        <div class="w-full max-w-md flex items-center justify-between mb-6">
          <div class="flex items-center gap-2">
            <div class="flex gap-1">
              <div class="w-6 h-1.5 bg-black rounded-full"></div>
              <div class="w-6 h-1.5 bg-neutral-200 rounded-full"></div>
              <div class="w-6 h-1.5 bg-neutral-200 rounded-full"></div>
              <div class="w-6 h-1.5 bg-neutral-200 rounded-full"></div>
              <div class="w-6 h-1.5 bg-neutral-200 rounded-full"></div>
            </div>
            <span class="text-xs text-neutral-400">1 of 12</span>
          </div>
          <div class="flex items-center gap-1.5">
            <i class="fa-solid fa-bolt text-neutral-500 text-xs"></i>
            <span class="text-xs text-neutral-500">2 Super Matches left today</span>
          </div>
        </div>

        <!-- Stack Container -->
        <div class="relative w-full max-w-md" style="height: 660px;">

          <!-- Background Card 3 (deepest) -->
          <div class="absolute inset-x-0 top-4 mx-auto w-[88%] bg-white border border-neutral-200 rounded-2xl shadow-sm" style="height: 580px; z-index: 1; transform: translateY(16px) scale(0.94);"></div>

          <!-- Background Card 2 -->
          <div class="absolute inset-x-0 top-0 mx-auto w-[94%] bg-white border border-neutral-200 rounded-2xl shadow-md" style="height: 600px; z-index: 2; transform: translateY(8px) scale(0.97);"></div>

          <!-- Primary Card (foreground) -->
          <div class="absolute inset-x-0 top-0 w-full bg-white border border-neutral-200 rounded-2xl shadow-xl flex flex-col overflow-hidden hover:-translate-y-1 transition-transform duration-200" style="height: 620px; z-index: 3;">

            <!-- Super Match Badge -->
            <div class="absolute top-4 left-4 z-10 bg-black text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <i class="fa-solid fa-bolt text-xs"></i>
              Super Match
            </div>

            <!-- Compatibility Badge -->
            <div class="absolute top-4 right-4 z-10 bg-white border border-neutral-200 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
              <span class="text-neutral-700">94% Compatible</span>
            </div>

            <!-- Visual Layer — Avatar (top 58%) -->
            <div class="bg-neutral-100 flex items-center justify-center relative" style="height: 58%;">
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-full h-full object-cover"/>
              <!-- Gradient overlay at bottom -->
              <div class="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent"></div>
            </div>

            <!-- Identity + Info Layer -->
            <div class="flex flex-col gap-3 px-6 pt-3 pb-5 flex-1">

              <!-- Name + Location -->
              <div class="flex items-start justify-between">
                <div>
                  <h2 class="text-xl text-black">Alex Rivera, 28</h2>
                  <p class="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                    <i class="fa-solid fa-location-dot text-neutral-400 text-xs"></i>
                    Brooklyn, New York
                  </p>
                </div>
                <button class="w-8 h-8 border border-neutral-200 rounded-lg flex items-center justify-center hover:bg-neutral-50">
                  <i class="fa-solid fa-bookmark text-neutral-500 text-xs"></i>
                </button>
              </div>

              <!-- Bio -->
              <p class="text-xs text-neutral-500 leading-relaxed">UX designer working remotely. I keep things tidy, respect quiet hours, and love cooking on weekends. Looking for a chill, compatible roommate for a two-bed in Brooklyn.</p>

              <!-- Habit Tags -->
              <div class="flex flex-wrap gap-1.5">
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-full border border-neutral-200">Night Owl</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-full border border-neutral-200">Non-smoker</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-full border border-neutral-200">WFH</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-full border border-neutral-200">Pet Friendly</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-full border border-neutral-200">Neat</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-full border border-neutral-200">Introverted</span>
              </div>

              <!-- Key Stats Grid -->
              <div class="grid grid-cols-3 gap-2 mt-auto">
                <div class="bg-neutral-50 border border-neutral-100 rounded-lg p-2.5 text-center">
                  <p class="text-xs text-neutral-400 mb-0.5">Budget</p>
                  <p class="text-sm text-black">$1,200/mo</p>
                </div>
                <div class="bg-neutral-50 border border-neutral-100 rounded-lg p-2.5 text-center">
                  <p class="text-xs text-neutral-400 mb-0.5">Move-in</p>
                  <p class="text-sm text-black">Mar 2026</p>
                </div>
                <div class="bg-neutral-50 border border-neutral-100 rounded-lg p-2.5 text-center">
                  <p class="text-xs text-neutral-400 mb-0.5">Verified</p>
                  <p class="text-sm text-black flex items-center justify-center gap-1"><i class="fa-solid fa-circle-check text-neutral-700 text-xs"></i> ID</p>
                </div>
              </div>

            </div>
          </div>
        </div>

        <!-- Control Bar -->
        <div id="control-bar" class="flex items-center gap-6 mt-8">
          <!-- Pass -->
          <div class="flex flex-col items-center gap-1.5">
            <button class="w-14 h-14 border-2 border-neutral-300 bg-white rounded-full flex items-center justify-center hover:border-neutral-500 hover:bg-neutral-50 transition-all shadow-sm">
              <i class="fa-solid fa-xmark text-neutral-500 text-xl"></i>
            </button>
            <span class="text-xs text-neutral-400">Pass</span>
          </div>

          <!-- Super Match -->
          <div class="flex flex-col items-center gap-1.5">
            <button class="w-10 h-10 border border-neutral-300 bg-white rounded-full flex items-center justify-center hover:border-neutral-500 hover:bg-neutral-50 transition-all shadow-sm">
              <i class="fa-solid fa-bolt text-neutral-500 text-sm"></i>
            </button>
            <span class="text-xs text-neutral-400">Super</span>
          </div>

          <!-- Connect -->
          <div class="flex flex-col items-center gap-1.5">
            <button class="w-14 h-14 bg-black rounded-full flex items-center justify-center hover:bg-neutral-800 transition-all shadow-lg">
              <i class="fa-solid fa-handshake text-white text-xl"></i>
            </button>
            <span class="text-xs text-neutral-700">Connect</span>
          </div>

          <!-- Shortlist -->
          <div class="flex flex-col items-center gap-1.5">
            <button class="w-10 h-10 border border-neutral-300 bg-white rounded-full flex items-center justify-center hover:border-neutral-500 hover:bg-neutral-50 transition-all shadow-sm">
              <i class="fa-solid fa-bookmark text-neutral-500 text-sm"></i>
            </button>
            <span class="text-xs text-neutral-400">Save</span>
          </div>

          <!-- Info -->
          <div class="flex flex-col items-center gap-1.5">
            <button class="w-10 h-10 border border-neutral-300 bg-white rounded-full flex items-center justify-center hover:border-neutral-500 hover:bg-neutral-50 transition-all shadow-sm">
              <i class="fa-solid fa-circle-info text-neutral-500 text-sm"></i>
            </button>
            <span class="text-xs text-neutral-400">Details</span>
          </div>
        </div>

        <!-- Keyboard Shortcut Hint -->
        <div class="mt-4 flex items-center gap-4">
          <span class="text-xs text-neutral-300 flex items-center gap-1.5">
            <kbd class="border border-neutral-200 rounded px-1.5 py-0.5 text-xs bg-white text-neutral-400">←</kbd>
            Pass
          </span>
          <span class="text-xs text-neutral-300 flex items-center gap-1.5">
            <kbd class="border border-neutral-200 rounded px-1.5 py-0.5 text-xs bg-white text-neutral-400">→</kbd>
            Connect
          </span>
          <span class="text-xs text-neutral-300 flex items-center gap-1.5">
            <kbd class="border border-neutral-200 rounded px-1.5 py-0.5 text-xs bg-white text-neutral-400">↑</kbd>
            Super Match
          </span>
        </div>

      </div>

      <!-- Right Sidebar — Compatibility Breakdown -->
      <div id="compatibility-panel" class="w-64 shrink-0 flex flex-col gap-4">
        <p class="text-xs text-neutral-500 uppercase tracking-widest mb-1">Compatibility</p>

        <!-- Overall Score -->
        <div class="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col items-center gap-2">
          <div class="w-16 h-16 rounded-full border-4 border-black flex items-center justify-center">
            <span class="text-lg text-black">94%</span>
          </div>
          <p class="text-xs text-neutral-500">Overall Match Score</p>
        </div>

        <!-- Breakdown -->
        <div class="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col gap-3">
          <p class="text-xs text-neutral-700 mb-1">Score Breakdown</p>
          <div class="flex flex-col gap-2.5">
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs text-neutral-500">Budget Overlap</span>
                <span class="text-xs text-neutral-700">98%</span>
              </div>
              <div class="w-full h-1.5 bg-neutral-100 rounded-full">
                <div class="h-1.5 bg-black rounded-full" style="width: 98%;"></div>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs text-neutral-500">Lifestyle Fit</span>
                <span class="text-xs text-neutral-700">92%</span>
              </div>
              <div class="w-full h-1.5 bg-neutral-100 rounded-full">
                <div class="h-1.5 bg-black rounded-full" style="width: 92%;"></div>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs text-neutral-500">Sleep Schedule</span>
                <span class="text-xs text-neutral-700">89%</span>
              </div>
              <div class="w-full h-1.5 bg-neutral-100 rounded-full">
                <div class="h-1.5 bg-neutral-400 rounded-full" style="width: 89%;"></div>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs text-neutral-500">Cleanliness</span>
                <span class="text-xs text-neutral-700">95%</span>
              </div>
              <div class="w-full h-1.5 bg-neutral-100 rounded-full">
                <div class="h-1.5 bg-black rounded-full" style="width: 95%;"></div>
              </div>
            </div>
            <div>
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs text-neutral-500">Location</span>
                <span class="text-xs text-neutral-700">96%</span>
              </div>
              <div class="w-full h-1.5 bg-neutral-100 rounded-full">
                <div class="h-1.5 bg-black rounded-full" style="width: 96%;"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Shared Traits -->
        <div class="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col gap-3">
          <p class="text-xs text-neutral-700">You Both Are</p>
          <div class="flex flex-wrap gap-1.5">
            <span class="text-xs bg-neutral-900 text-white px-2.5 py-1 rounded-full">Night Owl</span>
            <span class="text-xs bg-neutral-900 text-white px-2.5 py-1 rounded-full">Non-smoker</span>
            <span class="text-xs bg-neutral-900 text-white px-2.5 py-1 rounded-full">WFH</span>
            <span class="text-xs bg-neutral-900 text-white px-2.5 py-1 rounded-full">Pet Friendly</span>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col gap-2">
          <p class="text-xs text-neutral-700 mb-1">Quick Actions</p>
          <button class="w-full flex items-center gap-2 bg-black text-white text-xs px-4 py-2.5 rounded-lg hover:bg-neutral-800 transition-all">
            <i class="fa-solid fa-handshake text-xs"></i>
            Send Connect Request
          </button>
          <button class="w-full flex items-center gap-2 border border-neutral-200 text-neutral-700 text-xs px-4 py-2.5 rounded-lg hover:bg-neutral-50 transition-all">
            <i class="fa-solid fa-bolt text-neutral-500 text-xs"></i>
            Use Super Match
          </button>
          <button class="w-full flex items-center gap-2 border border-neutral-200 text-neutral-700 text-xs px-4 py-2.5 rounded-lg hover:bg-neutral-50 transition-all">
            <i class="fa-solid fa-bookmark text-neutral-500 text-xs"></i>
            Add to Shortlist
          </button>
        </div>

        <!-- Report -->
        <button class="text-xs text-neutral-400 hover:text-neutral-600 flex items-center gap-1.5 mx-auto">
          <i class="fa-solid fa-flag text-xs"></i>
          Report profile
        </button>

      </div>

    </div>
  </main>

  <!-- Footer -->
  <footer id="footer" class="w-full bg-white border-t border-neutral-200 px-6 py-8">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 bg-black rounded-md flex items-center justify-center">
          <i class="fa-solid fa-house text-white text-xs"></i>
        </div>
        <span class="text-sm text-black">Roomly</span>
        <span class="text-xs text-neutral-300 mx-2">·</span>
        <span class="text-xs text-neutral-400">© 2026 All rights reserved.</span>
      </div>
      <div class="flex items-center gap-5">
        <a href="#" class="text-xs text-neutral-400 hover:text-black">Privacy</a>
        <a href="#" class="text-xs text-neutral-400 hover:text-black">Terms</a>
        <a href="#" class="text-xs text-neutral-400 hover:text-black">Help</a>
        <a href="#" class="text-xs text-neutral-400 hover:text-black">Contact</a>
      </div>
    </div>
  </footer>

</div>
                </body>
              </html>
            



                <html>
                <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                    <script src="https://cdn.tailwindcss.com"></script>
                    <script>
                        window.FontAwesomeConfig = {
                            autoReplaceSvg: 'nest', // Options: 'nest', 'remove', 'replace'
                        };
                    </script>
                    <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/js/all.min.js" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
                    <style>
                    </style>
                    <script>
                    tailwind.config = {
                    theme: {
                        extend: {
                        colors: {
                            primary: {"50":"#fafafa","100":"#f5f5f5","200":"#e5e5e5","300":"#d4d4d4","400":"#a3a3a3","500":"#737373","600":"#525252","700":"#404040","800":"#262626","900":"#171717","950":"#0a0a0a"}
                        }
                        }
                    }
                    }
                </script>
                </head>

                <body>
                        <div id="landing-page" class="w-full max-w-7xl mx-auto">

  <!-- Header -->
  <header id="header" class="w-full border-b border-neutral-200 bg-white sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
          <i class="fa-solid fa-house text-white text-sm"></i>
        </div>
        <span class="text-xl text-black tracking-tight">Roomly</span>
      </div>
      <nav class="hidden md:flex items-center gap-8">
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">How It Works</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">Features</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">About</a>
        <a href="#" class="text-sm text-neutral-600 hover:text-black transition-colors">FAQ</a>
      </nav>
      <div class="flex items-center gap-3">
        <button class="text-sm text-neutral-700 px-4 py-2 rounded-md border border-neutral-300 hover:bg-neutral-50">Log In</button>
        <button class="text-sm text-white bg-black px-4 py-2 rounded-md hover:bg-neutral-800">Sign Up Free</button>
      </div>
    </div>
  </header>

  <!-- Hero Section -->
  <section id="hero" class="w-full bg-white px-6 py-20 h-[640px] flex items-center">
    <div class="max-w-7xl mx-auto w-full grid grid-cols-2 gap-16 items-center">
      <div class="flex flex-col gap-6">
        <div class="inline-flex items-center gap-2 bg-neutral-100 text-neutral-700 text-xs px-3 py-1.5 rounded-full w-fit">
          <i class="fa-solid fa-bolt text-neutral-500"></i>
          MVP Now Live — Find Your Match
        </div>
        <h1 class="text-5xl text-black leading-tight">Find Your Perfect Roommate Match</h1>
        <p class="text-lg text-neutral-500 leading-relaxed">Roomly matches you with compatible roommates based on your budget, location, lifestyle, and habits — not just a vacant room.</p>
        <div class="flex items-center gap-4 mt-2">
          <button class="flex items-center gap-2 bg-black text-white text-sm px-6 py-3 rounded-lg hover:bg-neutral-800">
            <i class="fa-solid fa-user-plus"></i>
            Get Started Free
          </button>
          <button class="flex items-center gap-2 text-sm text-neutral-700 border border-neutral-300 px-6 py-3 rounded-lg hover:bg-neutral-50">
            <i class="fa-solid fa-play text-neutral-400"></i>
            See How It Works
          </button>
        </div>
        <div class="flex items-center gap-6 mt-4 pt-4 border-t border-neutral-100">
          <div class="flex items-center gap-2">
            <div class="flex -space-x-2">
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=101" class="w-7 h-7 rounded-full border-2 border-white bg-neutral-100"/>
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=202" class="w-7 h-7 rounded-full border-2 border-white bg-neutral-100"/>
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=303" class="w-7 h-7 rounded-full border-2 border-white bg-neutral-100"/>
            </div>
            <span class="text-xs text-neutral-500">12,000+ users matched</span>
          </div>
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <span class="text-xs text-neutral-500 ml-1">4.9/5 rating</span>
          </div>
        </div>
      </div>
      <div class="relative flex justify-center">
        <div class="w-80 bg-white border border-neutral-200 rounded-2xl shadow-xl p-5">
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs text-neutral-500 uppercase tracking-wide">Match Found</span>
            <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-1 rounded-full">94% Compatible</span>
          </div>
          <div class="flex flex-col items-center gap-3 mb-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-20 h-20 rounded-full bg-neutral-100 border border-neutral-200"/>
            <div class="text-center">
              <p class="text-base text-black">Alex Rivera</p>
              <p class="text-xs text-neutral-500">Brooklyn, New York</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2 mb-4">
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Budget</p>
              <p class="text-sm text-black">$1,200/mo</p>
            </div>
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Move-in</p>
              <p class="text-sm text-black">Feb 2026</p>
            </div>
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Schedule</p>
              <p class="text-sm text-black">Night Owl</p>
            </div>
            <div class="bg-neutral-50 rounded-lg p-2.5 text-center">
              <p class="text-xs text-neutral-400 mb-0.5">Pets</p>
              <p class="text-sm text-black">Pet Friendly</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button class="flex-1 flex items-center justify-center gap-1.5 border border-neutral-300 rounded-lg py-2 text-sm text-neutral-600">
              <i class="fa-solid fa-xmark"></i> Pass
            </button>
            <button class="flex-1 flex items-center justify-center gap-1.5 bg-black text-white rounded-lg py-2 text-sm">
              <i class="fa-solid fa-handshake"></i> Connect
            </button>
          </div>
        </div>
        <!-- Floating badge -->
        <div class="absolute -top-4 -right-4 bg-black text-white text-xs px-3 py-2 rounded-xl shadow-lg flex items-center gap-1.5">
          <i class="fa-solid fa-bolt"></i> Super Match
        </div>
        <div class="absolute -bottom-4 -left-4 bg-white border border-neutral-200 text-xs px-3 py-2 rounded-xl shadow-lg flex items-center gap-1.5">
          <i class="fa-solid fa-comment text-neutral-500"></i>
          <span class="text-neutral-700">Chat unlocked!</span>
        </div>
      </div>
    </div>
  </section>

  <!-- How It Works -->
  <section id="how-it-works" class="w-full bg-neutral-50 px-6 py-20">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-2">The Process</p>
        <h2 class="text-3xl text-black">How Roomly Works</h2>
        <p class="text-neutral-500 mt-3 max-w-xl mx-auto text-sm">Four simple steps to find someone you'll actually want to live with.</p>
      </div>
      <div class="grid grid-cols-4 gap-8">
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-user-pen text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">1</div>
          <h3 class="text-sm text-black">Create Your Profile</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Sign up and tell us about yourself — your name, bio, and profile photo.</p>
        </div>
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-sliders text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">2</div>
          <h3 class="text-sm text-black">Set Preferences</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Define your budget, city, lifestyle habits, schedule, and dealbreakers.</p>
        </div>
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-magnifying-glass text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">3</div>
          <h3 class="text-sm text-black">Discover Matches</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Browse compatible profiles. Connect, shortlist, or pass on potential roommates.</p>
        </div>
        <div class="flex flex-col items-center text-center gap-4">
          <div class="w-14 h-14 bg-black rounded-2xl flex items-center justify-center">
            <i class="fa-solid fa-comments text-white text-xl"></i>
          </div>
          <div class="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">4</div>
          <h3 class="text-sm text-black">Chat & Decide</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">When both connect, chat unlocks. Real-time messaging with read receipts.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Features -->
  <section id="features" class="w-full bg-white px-6 py-20">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-2">Platform Features</p>
        <h2 class="text-3xl text-black">Everything You Need to Find the Right Fit</h2>
      </div>
      <div class="grid grid-cols-3 gap-6">
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-chart-bar text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Compatibility Algorithm</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Our matching engine scores compatibility on budget overlap, location, lifestyle habits, sleep schedules, and cleanliness preferences.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-bolt text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Super Match</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Send a high-priority signal to standout profiles. Super matches get surfaced first and notify the recipient immediately.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-bookmark text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Shortlist & Revisit</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Save profiles to your private shortlist and revisit anytime. No notification is sent to the other person.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-message text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Real-Time Chat</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">WebSocket-powered chat with typing indicators, read receipts, and unread counts — only available after mutual matching.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-brands fa-google text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Google OAuth</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Sign up or log in instantly with your Google account. No extra passwords needed.</p>
        </div>
        <div class="border border-neutral-200 rounded-xl p-6 flex flex-col gap-3 hover:border-neutral-400 transition-colors">
          <div class="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-filter text-neutral-700"></i>
          </div>
          <h3 class="text-sm text-black">Advanced Discovery Filters</h3>
          <p class="text-xs text-neutral-500 leading-relaxed">Filter matches by city, budget range, move-in date, lifestyle tags, and more to zero in on the best fits.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Discovery Preview -->
  <section id="discovery-preview" class="w-full bg-neutral-50 px-6 py-20">
    <div class="max-w-7xl mx-auto grid grid-cols-2 gap-16 items-center">
      <div>
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-3">Discovery</p>
        <h2 class="text-3xl text-black mb-4">Browse Profiles, Take Action</h2>
        <p class="text-neutral-500 text-sm leading-relaxed mb-8">Swipe through compatible profiles. Connect when you're interested, shortlist to revisit later, or pass to keep the feed fresh. Mutual connects unlock the chat.</p>
        <div class="flex flex-col gap-4">
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <i class="fa-solid fa-handshake text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Connect</p>
              <p class="text-xs text-neutral-500">Signal interest. If they connect back, you're matched and chat opens.</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 bg-neutral-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <i class="fa-solid fa-bookmark text-neutral-700 text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Shortlist</p>
              <p class="text-xs text-neutral-500">Save privately for later. Zero pressure, no notification sent.</p>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div class="w-8 h-8 bg-neutral-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <i class="fa-solid fa-xmark text-neutral-700 text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Pass</p>
              <p class="text-xs text-neutral-500">Not a fit? Pass and they won't show up in your feed again.</p>
            </div>
          </div>
        </div>
      </div>
      <div class="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
        <div class="flex items-center justify-between mb-5">
          <h3 class="text-sm text-black">Discover Roommates</h3>
          <div class="flex items-center gap-2">
            <button class="text-xs border border-neutral-200 rounded-lg px-3 py-1.5 text-neutral-600 flex items-center gap-1">
              <i class="fa-solid fa-filter text-neutral-400"></i> Filters
            </button>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <!-- Profile Card 1 -->
          <div class="flex items-center gap-4 border border-neutral-200 rounded-xl p-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=505" class="w-12 h-12 rounded-full bg-neutral-100"/>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <p class="text-sm text-black">Jordan Kim</p>
                <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full">91% Match</span>
              </div>
              <p class="text-xs text-neutral-500 mb-2">Austin, TX · $900–$1,100/mo · Early Bird</p>
              <div class="flex gap-1 flex-wrap">
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Non-smoker</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Pet Friendly</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Remote Worker</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center"><i class="fa-solid fa-handshake text-white text-xs"></i></button>
              <button class="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-bookmark text-neutral-600 text-xs"></i></button>
            </div>
          </div>
          <!-- Profile Card 2 -->
          <div class="flex items-center gap-4 border border-neutral-200 rounded-xl p-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=606" class="w-12 h-12 rounded-full bg-neutral-100"/>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <p class="text-sm text-black">Priya Sharma</p>
                <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full">88% Match</span>
              </div>
              <p class="text-xs text-neutral-500 mb-2">Chicago, IL · $1,000–$1,300/mo · Night Owl</p>
              <div class="flex gap-1 flex-wrap">
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Vegan</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">No Pets</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Student</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center"><i class="fa-solid fa-handshake text-white text-xs"></i></button>
              <button class="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-bookmark text-neutral-600 text-xs"></i></button>
            </div>
          </div>
          <!-- Profile Card 3 -->
          <div class="flex items-center gap-4 border border-neutral-200 rounded-xl p-4">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=707" class="w-12 h-12 rounded-full bg-neutral-100"/>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <p class="text-sm text-black">Marcus Lee</p>
                <span class="text-xs bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full">85% Match</span>
              </div>
              <p class="text-xs text-neutral-500 mb-2">Seattle, WA · $1,100–$1,500/mo · Flexible</p>
              <div class="flex gap-1 flex-wrap">
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Social</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Pet Friendly</span>
                <span class="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full">Employed</span>
              </div>
            </div>
            <div class="flex flex-col gap-2">
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center"><i class="fa-solid fa-handshake text-white text-xs"></i></button>
              <button class="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center"><i class="fa-solid fa-bookmark text-neutral-600 text-xs"></i></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Chat Preview -->
  <section id="chat-preview" class="w-full bg-white px-6 py-20">
    <div class="max-w-7xl mx-auto grid grid-cols-2 gap-16 items-center">
      <div class="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
        <div class="flex border-b border-neutral-200" style="height:400px">
          <!-- Sidebar -->
          <div class="w-56 border-r border-neutral-200 flex flex-col">
            <div class="px-4 py-3 border-b border-neutral-100">
              <p class="text-xs text-neutral-700">Messages</p>
            </div>
            <div class="flex flex-col overflow-y-auto">
              <div class="flex items-center gap-3 px-4 py-3 bg-neutral-50 border-b border-neutral-100">
                <div class="relative">
                  <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-9 h-9 rounded-full bg-neutral-100"/>
                  <div class="absolute bottom-0 right-0 w-2.5 h-2.5 bg-black rounded-full border-2 border-white"></div>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-xs text-black">Alex Rivera</p>
                  <p class="text-xs text-neutral-400 truncate">Sounds great! When...</p>
                </div>
                <div class="flex flex-col items-end gap-1">
                  <span class="text-xs text-neutral-400">2m</span>
                  <span class="w-4 h-4 bg-black text-white text-xs rounded-full flex items-center justify-center">2</span>
                </div>
              </div>
              <div class="flex items-center gap-3 px-4 py-3 border-b border-neutral-100">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=505" class="w-9 h-9 rounded-full bg-neutral-100"/>
                <div class="flex-1 min-w-0">
                  <p class="text-xs text-black">Jordan Kim</p>
                  <p class="text-xs text-neutral-400 truncate">Hey! I saw your profile...</p>
                </div>
                <span class="text-xs text-neutral-400">1h</span>
              </div>
              <div class="flex items-center gap-3 px-4 py-3 border-b border-neutral-100">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=606" class="w-9 h-9 rounded-full bg-neutral-100"/>
                <div class="flex-1 min-w-0">
                  <p class="text-xs text-black">Priya Sharma</p>
                  <p class="text-xs text-neutral-400 truncate">I'm looking for Feb 2026</p>
                </div>
                <span class="text-xs text-neutral-400">3h</span>
              </div>
            </div>
          </div>
          <!-- Chat Window -->
          <div class="flex-1 flex flex-col">
            <div class="flex items-center gap-3 px-4 py-3 border-b border-neutral-100">
              <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-8 h-8 rounded-full bg-neutral-100"/>
              <div>
                <p class="text-xs text-black">Alex Rivera</p>
                <p class="text-xs text-neutral-400">Online now</p>
              </div>
            </div>
            <div class="flex-1 flex flex-col gap-3 px-4 py-4 overflow-y-auto">
              <div class="flex gap-2">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-6 h-6 rounded-full bg-neutral-100 shrink-0 mt-1"/>
                <div class="bg-neutral-100 rounded-2xl rounded-tl-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-neutral-700">Hey! Loved your profile. Are you still looking for a place in Brooklyn?</p>
                  <p class="text-xs text-neutral-400 mt-1">10:14 AM</p>
                </div>
              </div>
              <div class="flex gap-2 justify-end">
                <div class="bg-black rounded-2xl rounded-tr-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-white">Yes! I'm targeting March 2026. My budget is around $1,200. What about you?</p>
                  <div class="flex items-center justify-end gap-1 mt-1">
                    <p class="text-xs text-neutral-400">10:16 AM</p>
                    <i class="fa-solid fa-check-double text-neutral-400 text-xs"></i>
                  </div>
                </div>
              </div>
              <div class="flex gap-2">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-6 h-6 rounded-full bg-neutral-100 shrink-0 mt-1"/>
                <div class="bg-neutral-100 rounded-2xl rounded-tl-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-neutral-700">Perfect! Same budget range. I work remotely so schedule flexibility is key.</p>
                  <p class="text-xs text-neutral-400 mt-1">10:17 AM</p>
                </div>
              </div>
              <div class="flex gap-2">
                <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=404" class="w-6 h-6 rounded-full bg-neutral-100 shrink-0 mt-1"/>
                <div class="bg-neutral-100 rounded-2xl rounded-tl-none px-3 py-2 max-w-xs">
                  <p class="text-xs text-neutral-500 italic">Alex is typing...</p>
                </div>
              </div>
            </div>
            <div class="px-4 py-3 border-t border-neutral-100 flex items-center gap-2">
              <input type="text" placeholder="Type a message..." class="flex-1 text-xs border border-neutral-200 rounded-lg px-3 py-2 outline-none"/>
              <button class="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                <i class="fa-solid fa-paper-plane text-white text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div>
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-3">Real-Time Chat</p>
        <h2 class="text-3xl text-black mb-4">Chat Opens When You Both Connect</h2>
        <p class="text-neutral-500 text-sm leading-relaxed mb-8">No awkward cold messages — chat is unlocked only after mutual interest. Powered by WebSockets for instant delivery.</p>
        <div class="flex flex-col gap-4">
          <div class="flex items-center gap-3 bg-neutral-50 rounded-xl p-4">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0">
              <i class="fa-solid fa-wifi text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">WebSocket Powered</p>
              <p class="text-xs text-neutral-500">Instant delivery with live typing indicators and presence status.</p>
            </div>
          </div>
          <div class="flex items-center gap-3 bg-neutral-50 rounded-xl p-4">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0">
              <i class="fa-solid fa-check-double text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Read Receipts</p>
              <p class="text-xs text-neutral-500">Know when your message has been seen. Auto-marked on message load.</p>
            </div>
          </div>
          <div class="flex items-center gap-3 bg-neutral-50 rounded-xl p-4">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0">
              <i class="fa-solid fa-bell text-white text-xs"></i>
            </div>
            <div>
              <p class="text-sm text-black">Unread Counts</p>
              <p class="text-xs text-neutral-500">Badge indicators keep you updated across all your active conversations.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Testimonials -->
  <section id="testimonials" class="w-full bg-neutral-50 px-6 py-20">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-14">
        <p class="text-xs text-neutral-400 uppercase tracking-widest mb-2">Stories</p>
        <h2 class="text-3xl text-black">Roommates Found Through Roomly</h2>
      </div>
      <div class="grid grid-cols-3 gap-6">
        <div class="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col gap-4">
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
          </div>
          <p class="text-sm text-neutral-600 leading-relaxed">"Found my roommate in less than a week. The compatibility score was spot on — we have the same sleep schedule and budget. Couldn't be happier."</p>
          <div class="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=808" class="w-9 h-9 rounded-full bg-neutral-100"/>
            <div>
              <p class="text-sm text-black">Sarah Chen</p>
              <p class="text-xs text-neutral-400">San Francisco, CA</p>
            </div>
          </div>
        </div>
        <div class="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col gap-4">
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
          </div>
          <p class="text-sm text-neutral-600 leading-relaxed">"The chat feature made it so easy to get to know my potential roommate before committing. The mutual connect requirement felt really respectful."</p>
          <div class="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=909" class="w-9 h-9 rounded-full bg-neutral-100"/>
            <div>
              <p class="text-sm text-black">David Park</p>
              <p class="text-xs text-neutral-400">New York, NY</p>
            </div>
          </div>
        </div>
        <div class="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col gap-4">
          <div class="flex items-center gap-1">
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-solid fa-star text-neutral-700 text-xs"></i>
            <i class="fa-regular fa-star text-neutral-400 text-xs"></i>
          </div>
          <p class="text-sm text-neutral-600 leading-relaxed">"Super Match helped me get noticed by my top pick. We matched within hours. Moving in together next month. Roomly actually works."</p>
          <div class="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100">
            <img src="https://api.dicebear.com/7.x/notionists/svg?scale=200&seed=1010" class="w-9 h-9 rounded-full bg-neutral-100"/>
            <div>
              <p class="text-sm text-black">Lena Torres</p>
              <p class="text-xs text-neutral-400">Austin, TX</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section id="cta" class="w-full bg-black px-6 py-20">
    <div class="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
      <div class="w-14 h-14 bg-white rounded-2xl flex items-center justify-center">
        <i class="fa-solid fa-house text-black text-xl"></i>
      </div>
      <h2 class="text-4xl text-white">Ready to Find Your Roommate?</h2>
      <p class="text-neutral-400 text-sm leading-relaxed max-w-lg">Join thousands of people already using Roomly to find compatible, trustworthy roommates. Create your profile today — it's free.</p>
      <div class="flex items-center gap-4 mt-2">
        <button class="flex items-center gap-2 bg-white text-black text-sm px-6 py-3 rounded-lg hover:bg-neutral-100">
          <i class="fa-solid fa-user-plus"></i>
          Create Free Account
        </button>
        <button class="flex items-center gap-2 text-sm text-neutral-300 border border-neutral-700 px-6 py-3 rounded-lg hover:border-neutral-500">
          <i class="fa-brands fa-google"></i>
          Continue with Google
        </button>
      </div>
      <p class="text-xs text-neutral-600 mt-2">No credit card required · Takes 2 minutes to set up</p>
    </div>
  </section>

  <!-- Footer -->
  <footer id="footer" class="w-full bg-white border-t border-neutral-200 px-6 py-12">
    <div class="max-w-7xl mx-auto grid grid-cols-4 gap-10">
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-2">
          <div class="w-7 h-7 bg-black rounded-lg flex items-center justify-center">
            <i class="fa-solid fa-house text-white text-xs"></i>
          </div>
          <span class="text-base text-black">Roomly</span>
        </div>
        <p class="text-xs text-neutral-500 leading-relaxed">The roommate matching platform built around compatibility, not just vacancy.</p>
        <div class="flex items-center gap-3 mt-2">
          <a href="#" class="w-8 h-8 border border-neutral-200 rounded-lg flex items-center justify-center text-neutral-500 hover:border-neutral-400">
            <i class="fa-brands fa-twitter text-xs"></i>
          </a>
          <a href="#" class="w-8 h-8 border border-neutral-200 rounded-lg flex items-center justify-center text-neutral-500 hover:border-neutral-400">
            <i class="fa-brands fa-instagram text-xs"></i>
          </a>
          <a href="#" class="w-8 h-8 border border-neutral-200 rounded-lg flex items-center justify-center text-neutral-500 hover:border-neutral-400">
            <i class="fa-brands fa-linkedin text-xs"></i>
          </a>
        </div>
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-xs text-black uppercase tracking-wide">Product</p>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">How It Works</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Features</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Discovery</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Messaging</a>
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-xs text-black uppercase tracking-wide">Company</p>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">About</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Blog</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Careers</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Contact</a>
      </div>
      <div class="flex flex-col gap-3">
        <p class="text-xs text-black uppercase tracking-wide">Legal</p>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Privacy Policy</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Terms of Service</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Cookie Policy</a>
        <a href="#" class="text-xs text-neutral-500 hover:text-black">Community Guidelines</a>
      </div>
    </div>
    <div class="max-w-7xl mx-auto mt-10 pt-6 border-t border-neutral-100 flex items-center justify-between">
      <p class="text-xs text-neutral-400">© 2026 Roomly. All rights reserved.</p>
      <p class="text-xs text-neutral-400">Built for the roommate matching generation.</p>
    </div>
  </footer>

</div>
                        </body>
                        </html>
                        