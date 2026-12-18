import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { EquipmentService, BesoinResponse } from '../../services/equipment.service';

@Component({
  selector: 'app-equipment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="equipment-box">
      <h3>Équipements de la sortie</h3>

      <div class="actions">
        <button type="button" (click)="chargerTous()">Tous</button>
        <button type="button" (click)="chargerRestants()">Restants à couvrir</button>
      </div>

      <p *ngIf="erreur" class="erreur">{{ erreur }}</p>

      <div *ngFor="let b of besoins" class="besoin-card">
        <div>
          <strong>{{ b.nom }}</strong>
          <span> — {{ b.quantiteCouverte }} / {{ b.quantiteRequise }} {{ b.unite || '' }}</span>
          <span> (Reste : {{ b.resteACouvrir }})</span>
          <strong> [{{ b.statut }}]</strong>
        </div>

        <div *ngIf="b.statut === 'OUVERT'" class="contrib-form">
          <input #q type="number" min="1" [max]="b.resteACouvrir" placeholder="Qté" />
          <button type="button" (click)="contribuer(b.id, +q.value)">Contribuer</button>
        </div>
      </div>

      <h4>Ajouter un besoin</h4>
      <form (ngSubmit)="ajouterBesoin()" class="add-form">
        <input [(ngModel)]="nom" name="nom" placeholder="Nom (ex: Tente)" required />
        <input [(ngModel)]="unite" name="unite" placeholder="Unité (ex: pièce)" />
        <input [(ngModel)]="quantiteRequise" name="quantiteRequise" type="number" min="1" required />
        <button type="submit">Ajouter</button>
      </form>
    </section>
  `
})
export class EquipmentComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);

  @Input() sortieId = '';
  @Input() userId = '';

  besoins: BesoinResponse[] = [];
  erreur = '';

  nom = '';
  unite = 'pièce';
  quantiteRequise = 1;

  constructor(private equipmentService: EquipmentService) {}

  ngOnInit(): void {
    const paramId =
      this.route.snapshot.paramMap.get('id') ??
      this.route.firstChild?.snapshot.paramMap.get('id') ??
      this.route.parent?.snapshot.paramMap.get('id');

    if (paramId) {
      this.sortieId = paramId;
    }

    if (!this.sortieId) {
      this.erreur = 'Identifiant de sortie manquant.';
      return;
    }

    this.chargerTous();
  }

  chargerTous(): void {
    this.erreur = '';
    this.equipmentService.getBesoins(this.sortieId).subscribe({
      next: (data) => (this.besoins = data),
      error: () => (this.erreur = 'Impossible de charger les besoins.')
    });
  }

  chargerRestants(): void {
    this.erreur = '';
    this.equipmentService.getRestants(this.sortieId).subscribe({
      next: (data) => (this.besoins = data),
      error: () => (this.erreur = 'Impossible de charger les besoins restants.')
    });
  }

  ajouterBesoin(): void {
    if (!this.nom.trim() || this.quantiteRequise < 1 || !this.sortieId) return;
    this.erreur = '';
    this.equipmentService.ajouterBesoin(this.sortieId, {
      nom: this.nom.trim(),
      unite: this.unite.trim() || undefined,
      quantiteRequise: this.quantiteRequise
    }).subscribe({
      next: () => {
        this.nom = '';
        this.quantiteRequise = 1;
        this.chargerTous();
      },
      error: () => (this.erreur = "Erreur lors de l'ajout du besoin.")
    });
  }

  contribuer(besoinId: string, quantiteProposee: number): void {
    if (!quantiteProposee || quantiteProposee < 1) return;
    const utilisateurId = this.userId.trim() || '22222222-2222-2222-2222-222222222222';
    this.erreur = '';
    this.equipmentService.ajouterContribution(besoinId, {
      utilisateurId,
      quantiteProposee
    }).subscribe({
      next: () => this.chargerTous(),
      error: (err) => {
        if (err?.status === 409) {
          this.erreur = 'Ce besoin est annulé ou en conflit.';
        } else if (err?.status === 403) {
          this.erreur = 'Action non autorisée pour ce compte.';
        } else if (err?.status === 503) {
          this.erreur = 'Service temporairement indisponible.';
        } else {
          this.erreur = 'Erreur lors de la contribution.';
        }
      }
    });
  }
}