const api = "https://artifi-demo.onrender.com";
const socket = io(api);

function showPage(page){
  const app=document.getElementById('app');
  if(page==='home'){
    app.innerHTML=`<div class='home-banner'>
      <h2>Welcome to ARTIFI</h2>
      <p>Discover authentic Tamil Nadu artisan products. Support local culture through normal purchases, custom requests, and live auctions!</p>
      <img src='images/tamil_art.svg' width='300'/>
    </div>`;
  }
  if(page==='products'){
    axios.get(api+'/products').then(res=>{
      let html="<h2>Products</h2>";
      res.data.forEach(p=>{
        html+=`<div class='product'>
          <img src='${p.image}'/>
          <h3>${p.name}</h3>
          <p>₹${p.price}</p>
          <p>Rating: ${p.rating.toFixed(1)}⭐</p>
          <button onclick='rateProduct(${p.id})'>Rate 5⭐</button>
        </div>`;
      });
      app.innerHTML=html;
    });
  }
  if(page==='custom'){
    app.innerHTML=`<h2>Custom Request</h2>
      <form onsubmit='submitCustom(event)'>
        <input placeholder='Your name' name='name'/><br/>
        <input placeholder='Your email' name='email'/><br/>
        <textarea placeholder='Describe your design' name='description'></textarea><br/>
        <button type='submit'>Submit</button>
      </form>`;
  }
  if(page==='auction'){
    app.innerHTML=`<h2>Auction Room</h2>
      <div id='bids'></div>
      <input id='bidAmt' placeholder='Enter your bid' type='number'/>
      <button onclick='placeBid()'>Place Bid</button>`;
    socket.emit('join-auction',{});
    socket.on('new-bid',(bid)=>{
      document.getElementById('bids').innerHTML=`Current Bid: ₹${bid.amount} by ${bid.bidder}`;
    });
  }
  if(page==='login'){
    app.innerHTML=`<h2>Login</h2>
      <form onsubmit='login(event)'>
        <input placeholder='Email' name='email'/><br/>
        <button type='submit'>Login</button>
      </form>`;
  }
}

function submitCustom(e){
  e.preventDefault();
  const f=e.target;
  axios.post(api+'/custom-request',{name:f.name.value,email:f.email.value,description:f.description.value}).then(r=>{
    alert('Request submitted!');
  });
}

function login(e){
  e.preventDefault();
  const f=e.target;
  axios.post(api+'/auth/login',{email:f.email.value}).then(r=>{
    alert('Logged in with token:'+r.data.token);
  }).catch(()=>alert('Invalid user'));
}

function placeBid(){
  const amt=document.getElementById('bidAmt').value;
  socket.emit('place-bid',{amount:parseInt(amt),bidder:'User'});
}

function rateProduct(id){
  axios.post(api+'/rate/'+id,{rating:5}).then(r=>{
    alert('New rating: '+r.data.rating.toFixed(1));
    showPage('products');
  });
}

showPage('home');
