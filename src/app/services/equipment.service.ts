import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type StatutBesoin = 'OUVERT' | 'COUVERT' | 'ANNULE';

export interface BesoinResponse {
  id: string;
  sortieId: string;
  nom: string;
  description?: string;
  quantiteRequise: number;
  quantiteCouverte: number;
  resteACouvrir: number;
  unite?: string;
  statut: StatutBesoin;
}

export interface CreateBesoinRequest {
  nom: string;
  description?: string;
  quantiteRequise: number;
  unite?: string;
}

export interface CreateContributionRequest {
  utilisateurId: string;
  quantiteProposee: number;
  commentaire?: string;
}

@Injectable({ providedIn: 'root' })
export class EquipmentService {
  private readonly url = 'http://localhost:8085/api';

  constructor(private http: HttpClient) {}

  getBesoins(sortieId: string): Observable<BesoinResponse[]> {
    return this.http.get<BesoinResponse[]>(`${this.url}/sorties/${sortieId}/besoins-materiel`);
  }

  getRestants(sortieId: string): Observable<BesoinResponse[]> {
    return this.http.get<BesoinResponse[]>(`${this.url}/sorties/${sortieId}/besoins-materiel/restants`);
  }

  ajouterBesoin(sortieId: string, body: CreateBesoinRequest): Observable<BesoinResponse> {
    return this.http.post<BesoinResponse>(`${this.url}/sorties/${sortieId}/besoins-materiel`, body);
  }

  ajouterContribution(besoinId: string, body: CreateContributionRequest): Observable<unknown> {
    return this.http.post(`${this.url}/besoins-materiel/${besoinId}/contributions`, body);
  }

  retirerContribution(contributionId: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/contributions/${contributionId}`);
  }
}