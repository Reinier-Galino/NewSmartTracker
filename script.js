// nav
const navLinks=document.querySelectorAll('.nav a');
const pages=document.querySelectorAll('[data-page]');
navLinks.forEach(link=>link.addEventListener('click',e=>{e.preventDefault();navLinks.forEach(l=>l.classList.remove('active'));link.classList.add('active');const target=link.getAttribute('data-nav');pages.forEach(p=>p.classList.remove('active'));document.querySelector(`[data-page="${target}"]`).classList.add('active');}));

 document.getElementById("menuToggle").addEventListener("click", () => {
    document.querySelector(".sidebar").classList.toggle("show");
});
// auth
let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let adminCredentials = {username: 'admin', password: btoa('admin123')}; // Simple base64 "encryption" for demo

// auth tabs
document.getElementById('userLoginTab').addEventListener('click', () => {
    document.getElementById('userLoginForm').style.display = 'block';
    document.getElementById('userSignupForm').style.display = 'none';
    document.getElementById('adminLoginForm').style.display = 'none';
    document.querySelectorAll('.auth-tabs button').forEach(btn => btn.classList.remove('active'));
    document.getElementById('userLoginTab').classList.add('active');
});
document.getElementById('userSignupTab').addEventListener('click', () => {
    document.getElementById('userLoginForm').style.display = 'none';
    document.getElementById('userSignupForm').style.display = 'block';
    document.getElementById('adminLoginForm').style.display = 'none';
    document.querySelectorAll('.auth-tabs button').forEach(btn => btn.classList.remove('active'));
    document.getElementById('userSignupTab').classList.add('active');
});
document.getElementById('adminLoginTab').addEventListener('click', () => {
    document.getElementById('userLoginForm').style.display = 'none';
    document.getElementById('userSignupForm').style.display = 'none';
    document.getElementById('adminLoginForm').style.display = 'block';
    document.querySelectorAll('.auth-tabs button').forEach(btn => btn.classList.remove('active'));
    document.getElementById('adminLoginTab').classList.add('active');
});

// user login
document.getElementById('userLoginBtn').addEventListener('click', () => {
    const username = document.getElementById('userLoginUsername').value;
    const password = document.getElementById('userLoginPassword').value;
    const user = users.find(u => u.username === username && u.password === btoa(password));
    if (user) {
        currentUser = user;
        document.getElementById('authContainer').style.display = 'none';
        document.getElementById('mainApp').style.display = 'grid';
        renderAll();
    } else {
        alert('Invalid credentials');
    }
});

// user signup
document.getElementById('userSignupBtn').addEventListener('click', () => {
    const username = document.getElementById('userSignupUsername').value;
    const password = document.getElementById('userSignupPassword').value;
    const email = document.getElementById('userSignupEmail').value;
    if (username && password && email) {
        users.push({username, password: btoa(password), email});
        localStorage.setItem('users', JSON.stringify(users));
        alert('Signup successful');
        document.getElementById('userSignupTab').click();
    } else {
        alert('Fill all fields');
    }
});

// admin login
document.getElementById('adminLoginBtn').addEventListener('click', () => {
    const username = document.getElementById('adminLoginUsername').value;
    const password = document.getElementById('adminLoginPassword').value;
    if (username === adminCredentials.username && btoa(password) === adminCredentials.password) {
        document.getElementById('authContainer').style.display = 'none';
        document.getElementById('mainApp').style.display = 'grid';
        document.querySelector('[data-nav="admin-dashboard"]').click();
        renderAdminDashboard();
    } else {
        alert('Invalid admin credentials');
    }
});

// logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    currentUser = null;
    document.getElementById('authContainer').style.display = 'flex';
    document.getElementById('mainApp').style.display = 'none';
});
// load data
let data = JSON.parse(localStorage.getItem('retailData')) || [];

// cahrts
let salesChart,categoryChart,profitChart,predictionChart;


// auto refresh
function renderAll(){
    document.getElementById('txFilterBtn').addEventListener('click', ()=> {
    const from = document.getElementById('txFrom').value;
    const to = document.getElementById('txTo').value;

    if (!from || !to) return alert("Select both dates");

    const filtered = data.filter(r => r.date >= from && r.date <= to);

    renderDashboard(filtered);
});

document.getElementById('txClearBtn').addEventListener('click', ()=> {
    renderDashboard(data);
});

    function renderDashboard(filteredData) {
    const rows = filteredData || data;

    //sales overview
    const byDate = {};
    rows.forEach(r => {
        if (!byDate[r.date]) byDate[r.date] = 0;
        byDate[r.date] += r.sales;
    });
    const labels = Object.keys(byDate);
    const salesData = Object.values(byDate);

    if (salesChart) salesChart.destroy();
    salesChart = new Chart(document.getElementById('salesChart').getContext('2d'), {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'Daily Sales',
                data: salesData,
                backgroundColor: 'rgba(124, 58, 237,0.2)',
                borderColor: '#7c3aed',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            plugins: { legend: { labels: { color: '#f1f5f9' } } },
            scales: {
                x: { ticks: { color: '#cbd5e1' } },
                y: { ticks: { color: '#cbd5e1' } }
            }
        }
    });

    // transactions table
    const tbody = document.querySelector('#txTable tbody');
    tbody.innerHTML = '';

    rows.forEach(r => {
        tbody.innerHTML += `
            <tr>
                <td>${r.date}</td>
                <td>${r.product}</td>
                <td>${r.category}</td>
                <td>${r.quantity}</td>
                <td>₱${r.price.toFixed(2)}</td>
                <td>₱${r.sales.toFixed(2)}</td>
            </tr>`;
    });
    }
    data.sort((a, b) => new Date(a.date) - new Date(b.date));
    renderDashboard(data);

    
    // products table
    const prodTbody=document.querySelector('#productsTable tbody');prodTbody.innerHTML='';
    const products={};
    data.forEach(r=>{if(!products[r.product]) products[r.product]={category:r.category,price:r.price,total:0};products[r.product].total+=r.sales;});
    Object.entries(products).forEach(([name,p])=>{prodTbody.innerHTML+=`<tr><td>${name}</td><td>${p.category}</td><td>₱${p.price.toFixed(2)}</td><td>₱${p.total.toFixed(2)}</td></tr>`;});

    // key metrics
    const totalSales=data.reduce((sum,r)=>sum+r.sales,0);
    const totalProfit=totalSales*0.45;
    const expenses = totalSales - totalProfit;
    const profitMargin=(totalSales-expenses)/totalSales*100;
    document.getElementById('totalSales').textContent=`₱${totalSales.toFixed(2)}`;
    document.getElementById('totalProfit').textContent=`₱${totalProfit.toFixed(2)}`;
    document.getElementById('profitMargin').textContent=`${profitMargin}%`;

    // sales chart
    const byDate={};data.forEach(r=>{if(!byDate[r.date]) byDate[r.date]=0;byDate[r.date]+=r.sales;});
    const labels=Object.keys(byDate);const salesData=Object.values(byDate);
    if(salesChart)salesChart.destroy();
    salesChart=new Chart(document.getElementById('salesChart').getContext('2d'),{type:'line',data:{labels,datasets:[{label:'Daily Sales',data:salesData,backgroundColor:'rgba(124, 58, 237,0.2)',borderColor:'#7c3aed',borderWidth:2,fill:true,tension:0.3}]},options:{responsive:true,plugins:{legend:{labels:{color:'#f1f5f9'}}},scales:{x:{ticks:{color:'#cbd5e1'},grid:{color:'rgba(255,255,255,0.05)'}},y:{ticks:{color:'#cbd5e1',callback:v=>'₱'+v.toLocaleString()},grid:{color:'rgba(255,255,255,0.05)'}}}}});

    document.getElementById('dashFilterBtn').addEventListener('click', () => {
    const from = document.getElementById('dashFrom').value;
    const to = document.getElementById('dashTo').value;

    if (!from || !to) {
        alert("Please select both dates.");
        return;
    }

    const filtered = data.filter(r => r.date >= from && r.date <= to);

    renderDashboard(filtered);
});


    // category chart
    const byCat={};data.forEach(r=>{if(!byCat[r.category])byCat[r.category]=0;byCat[r.category]+=r.sales;});
    if(categoryChart)categoryChart.destroy();
    categoryChart=new Chart(document.getElementById('categoryChart').getContext('2d'),{type:'pie',data:{labels:Object.keys(byCat),datasets:[{label:'Sales by Category',data:Object.values(byCat),backgroundColor:['#7c3aed','#10b981','#06b6d4','#f59e0b','#ef4444']}]},options:{responsive:true,plugins:{legend:{labels:{color:'#f1f5f9'}}}}});

    // profit chart
    renderProfitChart(data);

    // prediction chart
    if(predictionChart)predictionChart.destroy();
    const predLabels=['Next Month'];const predValues=[totalSales*1.1];
    predictionChart=new Chart(document.getElementById('predictionChart').getContext('2d'),{type:'bar',data:{labels:predLabels, datasets:[{label:'Predicted Sales',data:predValues,backgroundColor:'#10b981'}]},options:{plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{color:'#f1f5f9',callback:v=>'₱'+v.toLocaleString()}}, x: { ticks: { color: '#f1f5f9'} }}}});
    document.getElementById('predictedExpense').textContent=`₱${(totalSales*0.55).toFixed(2)}`;
}


    // refresh for filter
    function renderProfitChart(filteredData){
        const monthNames=["January","February","March","April","May","June","July","August","September","October","November","December"];
        const monthGroups={};
        filteredData.forEach(r=>{
            const year=parseInt(r.date.slice(0,4));
            const monthNum=parseInt(r.date.slice(5,7));
            const label=`${monthNames[monthNum-1]} ${year}`;
            if(!monthGroups[label])monthGroups[label]={sales:0,profit:0,expenses:0};
            monthGroups[label].sales+=r.sales;
            monthGroups[label].profit+=r.sales*0.45;
            monthGroups[label].expenses+=r.sales*0.55;
        });
        const labels=Object.keys(monthGroups);
        const totalSalesData=labels.map(l=>monthGroups[l].sales);
        const grossProfitData=labels.map(l=>monthGroups[l].profit);
        const expenseData=labels.map(l=>monthGroups[l].expenses);
        if(profitChart)profitChart.destroy();
        profitChart=new Chart(document.getElementById('profitChart').getContext('2d'),{type:'bar',data:{labels,datasets:[{label:'Total Sales',data:totalSalesData,backgroundColor:'rgba(124, 58, 237,0.8)',borderColor:'#7c3aed',borderWidth:2},{label:'Gross Profit',data:grossProfitData,backgroundColor:'rgba(16, 185, 129,0.8)',borderColor:'#10b981',borderWidth:2},{label:'Expenses',data:expenseData,backgroundColor:'rgba(6, 182, 212,0.8)',borderColor:'#06b6d4',borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#f1f5f9',font:{size:13}},position:'bottom'}},scales:{x:{ticks:{color:'#cbd5e1'},grid:{color:'rgba(255,255,255,0.05)'}},y:{beginAtZero:true,ticks:{color:'#cbd5e1',callback:value=>'₱'+value.toLocaleString()},grid:{color:'rgba(255,255,255,0.05)'}}}}});
    }

    // add transaction
    document.getElementById('addTransaction').addEventListener('click',()=>{
        const date=document.getElementById('inputDate').value;
        const product=document.getElementById('inputProduct').value;
        const category=document.getElementById('inputCategory').value;
        const quantity=parseInt(document.getElementById('inputQuantity').value);
        const price=parseFloat(document.getElementById('inputPrice').value);
        if(!date||!product||!category||!quantity||!price)return alert('Please fill all fields.');
        const sales=quantity*price;
        data.push({date,product,category,quantity,price,sales});
        localStorage.setItem('retailData',JSON.stringify(data));
        renderAll();
        document.getElementById('inputDate').value = '';
        document.getElementById('inputProduct').value = '';
        document.getElementById('inputCategory').value = '';
        document.getElementById('inputQuantity').value = '';
        document.getElementById('inputPrice').value = '';
    });

    // filter
    document.getElementById('filterRange').addEventListener('click',()=>{
        const fromMonth=parseInt(document.getElementById('fromMonth').value);
        const fromYear=parseInt(document.getElementById('fromYear').value);
        const toMonth=parseInt(document.getElementById('toMonth').value);
        const toYear=parseInt(document.getElementById('toYear').value);
        const filteredData=data.filter(r=>{
        const rYear=parseInt(r.date.slice(0,4));
        const rMonth=parseInt(r.date.slice(5,7));
        return (rYear>fromYear||(rYear===fromYear&&rMonth>=fromMonth))&&(rYear<toYear||(rYear===toYear&&rMonth<=toMonth));
    });
    renderProfitChart(filteredData);
});

renderAll();