import fs from 'node:fs';
const p='data/films.json';
const d=JSON.parse(fs.readFileSync(p,'utf8'));
if(!d.films.some(f=>f.id==='15398783')){
  d.films.push({
    id:"15398783",
    kind:"series",
    type:"TVSeries",
    title:"Ночь дурака",
    original:"Fool Night",
    year:"2026",
    genres:["аниме","мультфильм","триллер","фантастика"],
    rating:7.417,
    votes:253,
    desc:"В мире, где уже сто лет солнце скрыто за плотными облаками, кислород на исходе. Люди могут пройти трансфлорацию — превратиться в растение и получить деньги на два года жизни. Тосиро Камия соглашается на процедуру и неожиданно обретает способность слышать язык растений.",
    poster:"https://cdnrrviubnyuntopbez5.svc.cdn.yandex.net/get-kinopoisk-image/4486454/b8ea2b8f-b064-41fd-8f16-37cf6b192339/600x900",
    url:"https://www.kinopoisk.ru/series/15398783/",
    country:["Япония"],
    director:["Ацуюки Юкава"],
    cast:["Коки Утияма","Дзюнъя Эноки","Минако Котобуки","Ая Эндо"],
    duration:25,
    note:"По одноимённой манге Касуми Ясуды.",
    posterFile:"posters/15398783.webp"
  });
  fs.writeFileSync(p, JSON.stringify(d,null,1),'utf8');
  console.log('added', d.films.length);
} else console.log('exists');