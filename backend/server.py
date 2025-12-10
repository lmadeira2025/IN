from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
from collections import defaultdict

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Pydantic Models
class Inspection(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    data: str
    meio_cais: str
    pins: List[int]
    horimetro: str
    militares: List[str]
    abordagens: Dict[str, int]
    notificacoes: Dict[str, int]
    retirada_trafego: Dict[str, int]
    apreensoes: Dict[str, int]
    etilometros: Dict[str, int]
    alcoolemia: Dict[str, int]
    observacoes: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class InspectionCreate(BaseModel):
    data: str
    meio_cais: str
    pins: List[int]
    horimetro: str
    militares: List[str]
    abordagens: Dict[str, int]
    notificacoes: Dict[str, int]
    retirada_trafego: Dict[str, int]
    apreensoes: Dict[str, int]
    etilometros: Dict[str, int]
    alcoolemia: Dict[str, int]
    observacoes: str

class InspectionUpdate(BaseModel):
    data: Optional[str] = None
    meio_cais: Optional[str] = None
    pins: Optional[List[int]] = None
    horimetro: Optional[str] = None
    militares: Optional[List[str]] = None
    abordagens: Optional[Dict[str, int]] = None
    notificacoes: Optional[Dict[str, int]] = None
    retirada_trafego: Optional[Dict[str, int]] = None
    apreensoes: Optional[Dict[str, int]] = None
    etilometros: Optional[Dict[str, int]] = None
    alcoolemia: Optional[Dict[str, int]] = None
    observacoes: Optional[str] = None

# Data lists
MEIOS = [
    "CAIS SANTA LUZIA", "CAIS DO CARMO", "CAIS ST. LUZIA / CARMO",
    "CAIS DA PRAIA GRANDE", "CAIS DA MANIVELA", "CAIS DO ABRAÃO",
    "CAIS DOS PESCADORES", "PRAIA DA PIEDADE", "PRAIA DO DENTISTA",
    "PRAIA DA BISCAIA", "PRAIA DA OBJETIVA", "CAIS PORTOGALO",
    "IATE CLUBE SANTOS", "VISTORIA", "VTR S10 9E95", "VTR S10 5G44",
    "VTR S10 9C66", "VTR PALIO 5867", "LAEP TAINHA", "LAEP DOURADO",
    "ECSR-P DOURADO II", "ECSR-M PRIMUS SEMPER", "ECSR-M TAMBAQUI",
    "ECSR-M BOTO", "ECSR-XG TUBARÃO", "MA ESPADARTE", "MA BARRACUDA",
    "MA BAIACU", "AVIPA", "OUTROS"
]

MILITARES = [
    "CC RAFAEL CAMÊLO", "CT(AA) RODRIGO LOPES", "1°TEN(RM2) FERNANDA FRAZÃO",
    "1ºTEN(RM2) ARIANE", "1ºTEN(AA) FABIANO", "SO-AM GILMAR", "SO-MR SÉRGIO ANDRADE",
    "SO-MO CARLOS", "SO-MO CORRÊA", "SO-EL LUIZ CARLOS", "SO-MR BRUNO PIERRE",
    "1ºSG-PL ALBERTO", "1ºSG-FR ARAUJO", "1ºSG-MO LEÃO", "1ºSG-AR CARUNCHO",
    "1ºSG-MR CEZAR", "1ºSG-CI ADEILTON", "1ºSG-CN MARCELO", "1°SG-PL HUGO",
    "2ºSG-MR EDIVANCI", "2ºSG-CP GONÇALVES", "2ºSG-PL MADEIRA", "2ºSG-MT CRUZ LIMA",
    "2°SG-FR MAIA", "2ºSG-BA REIS", "2°SG-BA MENESCAL", "2ºSG-HN WALLACE",
    "2ºSG-HN RENAN", "3°SG-PD ESTELA", "3ºSG-SI DIAMANTINO", "3°SG-MT WESLEY",
    "3ºSG-CN GUSTAVO", "3ºSG-EL VASCO", "3°SG-ES JUAN", "CB-SQ GEANDERSON",
    "CB-CP ENEVALDO", "CB-MO AMARAL", "MN-RM2 AVELLAR", "MN-RM2 LEONARDO",
    "MN-RM2 ARRUDA", "MN-RM2 OLIVEIRA", "MN-RC ARAUJO", "MN-RC FILIPHI",
    "MN-RC PAIVA", "MN-RC CORSINO", "MN-RC DE SOUZA", "MN-RC ROSÁRIO",
    "MN-RC CÂMARA"
]

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Projeto-IN API"}

@api_router.get("/meios")
async def get_meios():
    return {"meios": MEIOS}

@api_router.put("/meios")
async def update_meios(data: dict):
    global MEIOS
    if 'items' in data and isinstance(data['items'], list):
        MEIOS = data['items']
        return {"message": "Lista de meios atualizada com sucesso", "meios": MEIOS}
    raise HTTPException(status_code=400, detail="Formato inv\u00e1lido")

@api_router.get("/militares")
async def get_militares():
    return {"militares": MILITARES}

@api_router.put("/militares")
async def update_militares(data: dict):
    global MILITARES
    if 'items' in data and isinstance(data['items'], list):
        MILITARES = data['items']
        return {"message": "Lista de militares atualizada com sucesso", "militares": MILITARES}
    raise HTTPException(status_code=400, detail="Formato inv\u00e1lido")

@api_router.post("/inspections", response_model=Inspection)
async def create_inspection(input: InspectionCreate):
    inspection_dict = input.model_dump()
    inspection_obj = Inspection(**inspection_dict)
    
    doc = inspection_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.inspections.insert_one(doc)
    return inspection_obj

@api_router.get("/inspections/{inspection_id}", response_model=Inspection)
async def get_inspection_by_id(inspection_id: str):
    inspection = await db.inspections.find_one({"id": inspection_id}, {"_id": 0})
    
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspeção não encontrada")
    
    if isinstance(inspection['created_at'], str):
        inspection['created_at'] = datetime.fromisoformat(inspection['created_at'])
    
    return inspection

@api_router.get("/inspections", response_model=List[Inspection])
async def get_inspections(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    meio_cais: Optional[str] = None,
    pins: Optional[str] = None,
    militar: Optional[str] = None
):
    query = {}
    
    if start_date and end_date:
        query['data'] = {'$gte': start_date, '$lte': end_date}
    elif start_date:
        query['data'] = {'$gte': start_date}
    
    if meio_cais:
        query['meio_cais'] = meio_cais
    
    if pins:
        pin_list = [int(p) for p in pins.split(',')]
        query['pins'] = {'$in': pin_list}
    
    if militar:
        query['militares'] = {'$in': [militar]}
    
    inspections = await db.inspections.find(query, {"_id": 0}).to_list(10000)
    
    for insp in inspections:
        if isinstance(insp['created_at'], str):
            insp['created_at'] = datetime.fromisoformat(insp['created_at'])
    
    return inspections

@api_router.put("/inspections/{inspection_id}", response_model=Inspection)
async def update_inspection(inspection_id: str, input: InspectionUpdate):
    # Check if inspection exists
    existing = await db.inspections.find_one({"id": inspection_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Inspeção não encontrada")
    
    # Update only provided fields
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    
    if update_data:
        await db.inspections.update_one(
            {"id": inspection_id},
            {"$set": update_data}
        )
    
    # Return updated inspection
    updated = await db.inspections.find_one({"id": inspection_id}, {"_id": 0})
    
    if isinstance(updated['created_at'], str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    
    return updated

@api_router.delete("/inspections/{inspection_id}")
async def delete_inspection(inspection_id: str):
    # Check if inspection exists
    existing = await db.inspections.find_one({"id": inspection_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Inspeção não encontrada")
    
    # Delete the inspection
    result = await db.inspections.delete_one({"id": inspection_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=500, detail="Erro ao excluir inspeção")
    
    return {"message": "Inspeção excluída com sucesso", "id": inspection_id}

@api_router.get("/statistics/monthly")
async def get_monthly_statistics(year: Optional[int] = None, month: Optional[int] = None):
    if not year:
        now = datetime.now()
        year = now.year
        month = now.month
    
    inspections = await db.inspections.find({}, {"_id": 0}).to_list(10000)
    
    monthly_data = defaultdict(lambda: {'abordagens': 0, 'notificacoes': 0})
    
    for insp in inspections:
        try:
            date_parts = insp['data'].split('-')
            if len(date_parts) >= 2:
                year_month = f"{date_parts[0]}-{date_parts[1]}"
                
                for key, value in insp.get('abordagens', {}).items():
                    if key != 'TOTAL':
                        monthly_data[year_month]['abordagens'] += value
                
                for key, value in insp.get('notificacoes', {}).items():
                    if key != 'TOTAL':
                        monthly_data[year_month]['notificacoes'] += value
        except:
            continue
    
    sorted_months = sorted(monthly_data.keys())
    last_12_months = sorted_months[-12:] if len(sorted_months) > 12 else sorted_months
    
    result = {
        'labels': last_12_months,
        'abordagens': [monthly_data[m]['abordagens'] for m in last_12_months],
        'notificacoes': [monthly_data[m]['notificacoes'] for m in last_12_months]
    }
    
    return result

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()