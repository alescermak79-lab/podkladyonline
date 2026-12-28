// kam: adresa pro objednávky, nacitani: služba, která načte údaje z webu školky.
// produkty: ceník. Nový dokument = nový řádek. stav "objednat" jde objednat, "chystame" se jen ukazuje.
const NASTAVENI = {
  kam: "https://formsubmit.co/info@podklady-online.cz",
  nacitani: "https://mcp.ewelink.cz/skolky/nacti",
  produkty: [
    { id: "svp", nazev: "Školní vzdělávací program", predpis: "§ 5 odst. 3 školského zákona", odkaz: "https://www.zakonyprolidi.cz/cs/2004-561#p5-3", pozn: "do 1. 9. 2027 podle nového RVP PV", cena: 2900, stav: "objednat" },
    { id: "info106", nazev: "Povinně zveřejňované informace", predpis: "zákon č. 106/1999 Sb.", odkaz: "https://www.zakonyprolidi.cz/cs/1999-106#p5", pozn: "výroční zpráva do 1. března", cena: 690, stav: "objednat" },
    { id: "rad", nazev: "Školní řád", predpis: "§ 30 školského zákona", odkaz: "https://www.zakonyprolidi.cz/cs/2004-561#p30", pozn: "", cena: 1900, stav: "chystame" }
  ],
  // komplet: cena za všechny dokumenty dohromady; začne platit, až půjdou objednat všechny
  komplet: 5000
};
