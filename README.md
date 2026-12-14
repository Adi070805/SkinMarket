
# SkinMarket – Decentralized NFT Marketplace

## 1. Descrierea proiectului

SkinMarket este o aplicație descentralizată (DApp)
pentru crearea, colecționarea și tranzacționarea
skinurilor virtuale de gaming sub forma unor NFT-uri.

Proiectul utilizează blockchainul Ethereum pentru
gestionarea proprietății asupra obiectelor virtuale
și pentru efectuarea tranzacțiilor între utilizatori.

Aplicația este realizată în scop academic, în cadrul
disciplinei Blockchain.

## 2. Obiective

- Implementarea unor smart contracte în Solidity.
- Utilizarea standardului ERC-721 pentru NFT-uri.
- Gestionarea descentralizată a obiectelor virtuale.
- Implementarea unui marketplace pentru NFT-uri.
- Integrarea portofelului digital MetaMask.
- Testarea automată a smart contractelor.
- Dezvoltarea unei interfețe web pentru interacțiunea
  cu blockchainul.

## 3. Tehnologii utilizate

| Tehnologie | Rol |
|---|---|
| Solidity | Dezvoltarea smart contractelor |
| Ethereum | Infrastructura blockchain |
| Foundry | Compilare, testare și deployment |
| Forge | Testarea smart contractelor |
| Anvil | Blockchain Ethereum local |
| Cast | Interacțiunea cu blockchainul |
| OpenZeppelin | Implementări standardizate ERC-721 |
| React | Interfața grafică |
| Vite | Mediul de dezvoltare frontend |
| Ethers.js v6 | Integrarea Web3 |
| MetaMask | Portofel digital și semnarea tranzacțiilor |
| CSS și SVG | Designul aplicației |
| Git și GitHub | Versionarea codului sursă |

## 4. Arhitectura aplicației

```mermaid
flowchart TD
    A[Utilizator] --> B[React Frontend]
    B --> C[Ethers.js]
    C --> D[MetaMask]
    D --> E[Anvil - Ethereum Blockchain]
    E --> F[SkinNFT.sol]
    E --> G[Marketplace.sol]
    G --> F
```

Frontend-ul comunică prin Ethers.js și MetaMask
cu smart contractele publicate pe blockchain.

Informațiile despre proprietari, NFT-uri,
listări și tranzacții sunt citite din blockchain,
fără utilizarea unei baze de date tradiționale.

## 5. Smart contracts

### SkinNFT.sol

Contractul responsabil pentru crearea și
gestionarea NFT-urilor.

Utilizează standardul ERC-721 prin biblioteca
OpenZeppelin ERC721URIStorage.

Fiecare skin conține:

- Identificator unic (Token ID).
- Denumire.
- Tipul armei virtuale.
- Raritate.
- Metadata URI.

Nivelurile de raritate disponibile sunt:

- Common
- Uncommon
- Rare
- Epic
- Legendary

Funcții principale:

| Funcție | Descriere |
|---|---|
| mintSkin() | Creează un NFT |
| getSkin() | Returnează caracteristicile skinului |
| getRarityName() | Returnează denumirea rarității |
| ownerOf() | Identifică proprietarul NFT-ului |
| tokenURI() | Returnează metadata NFT-ului |
| approve() | Autorizează transferul NFT-ului |

### Marketplace.sol

Contractul responsabil pentru tranzacționarea
NFT-urilor între utilizatori.

| Funcție | Descriere |
|---|---|
| listSkin() | Listează un NFT la vânzare |
| buySkin() | Permite cumpărarea unui NFT |
| cancelListing() | Anulează o listare |
| withdrawFunds() | Permite retragerea fondurilor |
| listings() | Returnează datele unei listări |
| pendingWithdrawals() | Returnează fondurile disponibile |

Marketplace-ul utilizează un mecanism de escrow:
NFT-ul este păstrat temporar în smart contract
până la cumpărare sau anularea listării.

Fondurile rezultate din vânzare sunt disponibile
pentru retragere prin mecanismul Withdrawal Pattern.

## 6. Funcționalitățile aplicației

- Conectarea portofelului MetaMask.
- Detectarea schimbării contului și rețelei.
- Afișarea soldului în ETH.
- Crearea NFT-urilor din interfața web.
- Afișarea inventarului personal.
- Autorizarea transferurilor NFT.
- Listarea skinurilor la vânzare.
- Cumpărarea skinurilor.
- Anularea listărilor.
- Retragerea fondurilor.
- Estimarea consumului de gas.
- Tratarea erorilor tranzacțiilor.
- Afișarea istoricului de evenimente.
- Căutarea skinurilor.
- Filtrarea după raritate.
- Sortarea după preț și Token ID.
- Reprezentarea grafică SVG a skinurilor.

## 7. Evenimente blockchain

Smart contractele utilizează următoarele evenimente:

| Eveniment | Descriere |
|---|---|
| SkinMinted | Crearea unui NFT |
| SkinListed | Listarea unui NFT |
| SkinSold | Vânzarea unui NFT |
| ListingCancelled | Anularea unei listări |
| FundsWithdrawn | Retragerea fondurilor |

Evenimentele sunt citite prin Ethers.js și
afișate în secțiunea Transaction History.

## 8. Securitate

Proiectul utilizează următoarele mecanisme:

- Verificarea proprietarului NFT-ului.
- Verificarea autorizării transferului.
- Validarea prețului de vânzare.
- Validarea sumei plătite.
- Restricționarea anulării listărilor.
- Prevenirea cumpărării repetate a unui NFT listat.
- ReentrancyGuard.
- Withdrawal Pattern.
- Tratarea excepțiilor.
- Verificarea rețelei blockchain în frontend.

Aceste mecanisme sunt destinate unui proiect
academic și nu reprezintă un audit profesional
de securitate.

## 9. Structura proiectului

```text
SkinMarket/
├── src/
│   ├── SkinNFT.sol
│   └── Marketplace.sol
├── test/
│   ├── SkinNFT.t.sol
│   └── Marketplace.t.sol
├── script/
│   └── Deploy.s.sol
├── lib/
│   ├── forge-std/
│   └── openzeppelin-contracts/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── contracts.js
│   │   ├── Inventory.jsx
│   │   ├── Marketplace.jsx
│   │   ├── WithdrawFunds.jsx
│   │   ├── TransactionHistory.jsx
│   │   ├── SkinPreview.jsx
│   │   └── index.css
│   └── package.json
├── foundry.toml
├── foundry.lock
├── remappings.txt
├── .gitignore
└── README.md
```

## 10. Instalare și rulare

### Cerințe

- Git
- Foundry
- Node.js 24 și NPM
- MetaMask
- Linux, macOS sau Windows cu WSL

### Clonarea repository-ului

```bash
git clone --recurse-submodules https://github.com/Adi070805/SkinMarket.git
cd SkinMarket
```

### Instalarea bibliotecilor Solidity

```bash
git submodule update --init --recursive
```

### Compilarea smart contractelor

```bash
forge build
```

### Rularea testelor

```bash
forge test -vv
```

### Pornirea blockchainului local

Într-un terminal separat:

```bash
anvil --chain-id 31337
```

Terminalul trebuie să rămână deschis pe durata
utilizării aplicației.

### Deployment

În directorul principal al proiectului:

```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url http://127.0.0.1:8545 \
  --sender 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 \
  --unlocked \
  --broadcast
```

După deployment, adresele contractelor afișate
în terminal trebuie să corespundă adreselor
din frontend/src/contracts.js.

Dacă adresele diferă, acestea trebuie actualizate
în fișierul respectiv.

### Configurarea MetaMask

| Câmp | Valoare |
|---|---|
| Network name | Anvil Local |
| RPC URL | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Currency symbol | ETH |

Se importă două conturi de test generate de Anvil,
utilizând cheile private afișate în terminal.

Aceste chei sunt publice și nesigure pentru
utilizarea pe rețele reale. Nu trebuie folosite
pentru a stoca fonduri reale.

### Pornirea interfeței web

```bash
cd frontend
npm ci
npm run dev
```

Aplicația poate fi accesată la:

http://localhost:5173

Dacă Vite utilizează alt port, se accesează
adresa afișată în terminal.

## 11. Testare

Testarea smart contractelor este realizată
cu ajutorul framework-ului Foundry.

| Contract | Teste | Rezultat |
|---|---:|---|
| SkinNFT | 6 | PASS |
| Marketplace | 12 | PASS |
| Total | 18 | PASS |

Rezultatele obținute în mediul de dezvoltare:

- 18 teste trecute.
- 0 teste eșuate.
- 0 teste omise.

Frontend-ul a fost verificat prin ESLint
și prin generarea unui production build.

```bash
npm run lint
npm run build
```

## 12. Scenariu demonstrativ

1. Utilizatorul A conectează portofelul MetaMask.
2. Creează un skin NFT numit Crimson Dragon.
3. Selectează AK-47 și raritatea Legendary.
4. Listează skinul la prețul de 2 ETH.
5. Utilizatorul B conectează propriul portofel.
6. Cumpără NFT-ul și confirmă tranzacția.
7. NFT-ul apare în inventarul cumpărătorului.
8. Vânzătorul retrage cei 2 ETH disponibili.
9. Operațiunile sunt afișate în istoricul aplicației.

Toate tranzacțiile utilizează ETH de test,
fără valoare monetară reală.

## 13. Limitări și dezvoltări viitoare

- Aplicația utilizează un blockchain local.
- Starea blockchainului se poate pierde la
  repornirea Anvil fără salvarea acesteia.
- Imaginile SVG sunt generate în frontend.
- Inventarul parcurge identificatorii NFT-urilor,
  metodă potrivită pentru un volum redus de date.
- Istoricul nu urmărește în timp real toate
  tranzacțiile efectuate din exteriorul aplicației.
- Aplicația nu este integrată cu Steam sau CS2.

Posibile dezvoltări viitoare:

- Deployment pe o rețea Ethereum publică de test.
- Stocarea imaginilor prin IPFS.
- Indexarea eficientă a evenimentelor.
- Sistem de licitații pentru NFT-uri.
- Audit de securitate.

## 14. Concluzii

SkinMarket demonstrează utilizarea tehnologiei
blockchain într-o aplicație practică de gaming.

Proiectul integrează smart contracte, NFT-uri,
tranzacții Ethereum, portofele digitale,
testare automată și o interfață web funcțională.

Aplicația evidențiază transparența tranzacțiilor
și gestionarea descentralizată a proprietății
asupra obiectelor virtuale.


## 15. Capturi din aplicație

### Pagina principală

![Homepage](docs/screenshots/homepage.png)

### Marketplace

![Marketplace](docs/screenshots/marketplace.png)

### Inventarul personal

![Inventory](docs/screenshots/inventory.png)

### Crearea unui NFT

![Mint NFT](docs/screenshots/mint.png)

### Istoricul tranzacțiilor

![Transaction History](docs/screenshots/history.png)

### Retragerea fondurilor

![My Earnings](docs/screenshots/earnings.png)
