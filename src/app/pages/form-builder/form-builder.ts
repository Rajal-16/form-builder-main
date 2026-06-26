import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type FieldKind =
  | 'single-line'
  | 'paragraph'
  | 'checkbox'
  | 'dropdown'
  | 'radio'
  | 'date'
  | 'time'
  | 'upload'
  | 'rating-star'
  | 'image'
  | 'terms'
  | 'rating-number';

interface PaletteItem {
  kind: FieldKind;
  label: string;
  glyph: string;
  bg: string;
}

interface FieldValidation {
  type: 'Length' | 'Number' | 'Text' | 'Regular Expression';
  operator: string;
  value: string;
  errorText: string;
}

interface CanvasField {
  id: string;
  kind: FieldKind;
  displayName: string;
  glyph: string;
  bg: string;
  label: string;
  placeholder: string;
  required: boolean;
  expanded: boolean;
  menuOpen: boolean;
  showDescription: boolean;
  description: string;
  showValidation: boolean;
  validation: FieldValidation;
  hasOptions: boolean;
  options: string[];
}

// Form Setup tab is intentionally not implemented (per request: start from image 2).
type TabKey = 'setup' | 'builder' | 'code';

@Component({
  selector: 'app-form-builder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './form-builder.html',
  styleUrl: './form-builder.scss',
})
export class FormBuilder {
  // ---------- Tabs ----------
  activeTab: TabKey = 'builder';

  selectTab(tab: TabKey) {
    if (tab === 'setup') return; // not implemented in this build
    this.activeTab = tab;
    if (tab === 'code') this.generateIntegration();
  }

  goNext() {
    if (this.activeTab === 'builder') {
      this.activeTab = 'code';
      this.generateIntegration();
    }
  }

  cancel() {
    // Hook up to your routing / parent close logic.
    console.log('Form builder cancelled');
  }

  // ---------- Form Builder tab ----------
  searchTerm = '';

  palette: PaletteItem[] = [
    { kind: 'single-line', label: 'Single Line', glyph: 'T', bg: '#fde4cf' },
    { kind: 'paragraph', label: 'Paragraph', glyph: '≡', bg: '#d7f5e3' },
    { kind: 'checkbox', label: 'Checkbox', glyph: '✓', bg: '#fdf3c7' },
    { kind: 'dropdown', label: 'Dropdown', glyph: '▾', bg: '#fde2e1' },
    { kind: 'radio', label: 'Radio Button', glyph: '◉', bg: '#dde6fb' },
    { kind: 'date', label: 'Date Picker', glyph: '▦', bg: '#fde4cf' },
    { kind: 'time', label: 'Time Picker', glyph: '◷', bg: '#d7f5e3' },
    { kind: 'upload', label: 'Upload File', glyph: '⇧', bg: '#e3e0fb' },
    { kind: 'rating-star', label: 'Rating Star', glyph: '★', bg: '#fdf3c7' },
    { kind: 'image', label: 'Image', glyph: '▣', bg: '#dde6fb' },
    { kind: 'terms', label: 'Terms & Conditions', glyph: '§', bg: '#fde2e1' },
    { kind: 'rating-number', label: 'Rating Number', glyph: '#', bg: '#d7f5e3' },
  ];

  get filteredPalette(): PaletteItem[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.palette;
    return this.palette.filter((p) => p.label.toLowerCase().includes(term));
  }

  fields: CanvasField[] = [];
  private idCounter = 0;

  validationTypeOptions: FieldValidation['type'][] = [
    'Length',
    'Number',
    'Text',
    'Regular Expression',
  ];

  operatorOptions = [
    'Greater Then or Equal to',
    'Greater Then',
    'Less Then',
    'Less Then or Equal to',
    'Equal to',
    'Not Equal to',
    'Between',
    'Not Between',
    'Is Number',
    'Whole Number',
  ];

  private displayName(kind: FieldKind): string {
    switch (kind) {
      case 'single-line':
        return 'Short Answer';
      case 'paragraph':
        return 'Paragraph';
      case 'checkbox':
        return 'Checkbox';
      case 'dropdown':
        return 'Dropdown';
      case 'radio':
        return 'Radio Button';
      case 'date':
        return 'Date Picker';
      case 'time':
        return 'Time Picker';
      case 'upload':
        return 'Upload File';
      case 'rating-star':
        return 'Rating Star';
      case 'image':
        return 'Image';
      case 'terms':
        return 'Terms & Conditions';
      case 'rating-number':
        return 'Rating Number';
    }
  }

  private hasOptionsList(kind: FieldKind): boolean {
    return kind === 'checkbox' || kind === 'dropdown' || kind === 'radio';
  }

  addField(kind: FieldKind) {
    const palette = this.palette.find((p) => p.kind === kind);
    this.idCounter += 1;
    const field: CanvasField = {
      id: 'field-' + this.idCounter,
      kind,
      displayName: this.displayName(kind),
      glyph: palette?.glyph ?? 'T',
      bg: palette?.bg ?? '#fde4cf',
      label: '',
      placeholder: '',
      required: false,
      expanded: true,
      menuOpen: false,
      showDescription: false,
      description: '',
      showValidation: false,
      validation: { type: 'Number', operator: 'Greater Then', value: '', errorText: '' },
      hasOptions: this.hasOptionsList(kind),
      options: this.hasOptionsList(kind) ? ['Option 1', 'Option 2'] : [],
    };
    // collapse existing cards, keep the new one open — matches the Figma behaviour
    this.fields.forEach((f) => (f.expanded = false));
    this.fields.push(field);
  }

  toggleExpand(field: CanvasField) {
    field.expanded = !field.expanded;
  }

  toggleMenu(field: CanvasField, event: Event) {
    event.stopPropagation();
    const wasOpen = field.menuOpen;
    this.fields.forEach((f) => (f.menuOpen = false));
    field.menuOpen = !wasOpen;
  }

  closeMenus() {
    this.fields.forEach((f) => (f.menuOpen = false));
  }

  selectMenuOption(field: CanvasField, option: 'Show' | 'Description' | 'Response Validation') {
    if (option === 'Description') field.showDescription = !field.showDescription;
    if (option === 'Response Validation') field.showValidation = !field.showValidation;
    if (option === 'Show') field.expanded = true;
    field.menuOpen = false;
  }

  duplicateField(field: CanvasField) {
    this.idCounter += 1;
    const copy: CanvasField = JSON.parse(JSON.stringify(field));
    copy.id = 'field-' + this.idCounter;
    const index = this.fields.indexOf(field);
    this.fields.splice(index + 1, 0, copy);
  }

  removeField(field: CanvasField) {
    this.fields = this.fields.filter((f) => f.id !== field.id);
  }

  addOption(field: CanvasField) {
    field.options.push('Option ' + (field.options.length + 1));
  }

  removeOption(field: CanvasField, index: number) {
    field.options.splice(index, 1);
  }

  // Drag and drop from the palette onto the canvas
  draggingKind: FieldKind | null = null;

  onPaletteDragStart(event: DragEvent, item: PaletteItem) {
    this.draggingKind = item.kind;
    event.dataTransfer?.setData('text/plain', item.kind);
    event.dataTransfer!.effectAllowed = 'copy';
  }

  onCanvasDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onCanvasDrop(event: DragEvent) {
    event.preventDefault();
    const kind = (event.dataTransfer?.getData('text/plain') || this.draggingKind) as FieldKind;
    if (kind) this.addField(kind);
    this.draggingKind = null;
  }

  // ---------- Integration Code tab ----------
  shareLink = '';
  formId = '';
  qrCodeUrl = '';
  embedSnippet = '';
  linkCopied = false;
  codeCopied = false;

  private adjectives = ['colorably', 'silvery', 'amberly', 'brightly', 'quietly', 'swiftly'];
  private nouns = ['trypanosomal', 'meridian', 'cascade', 'lumen', 'horizon', 'baseline'];

  private randomFrom(list: string[]): string {
    return list[Math.floor(Math.random() * list.length)];
  }

  private randomId(length: number): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let out = '';
    for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  generateIntegration() {
    if (this.shareLink) return; // only generate once per session unless reset

    const subdomain = `${this.randomFrom(this.adjectives)}-${this.randomFrom(this.nouns)}-${this.randomId(7)}`;
    this.formId = `${this.randomId(6)}-${Math.floor(1000 + Math.random() * 9000)}-${this.randomId(2)}`;
    this.shareLink = `https://${subdomain}.ngrok-free.dev/app/inquiry-form/${this.formId}`;
    this.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
      this.shareLink
    )}`;

    this.embedSnippet = `<div id="inquiry-form-content"></div>
<script>
(function() {
  var container = document.getElementById("inquiry-form-content");
  if (container) {
    var iframe = document.createElement("iframe");
    iframe.src = "${this.shareLink}";
    iframe.style.cssText = "width:100%; border:none; display:block; overflow:hidden; transition: height 0.2s ease-in-out;";
    container.appendChild(iframe);

    window.addEventListener("message", function(event) {
      if (event.data && event.data.height) {
        iframe.style.height = event.data.height + "px";
      }
    });
  }
})();
</script>`;
  }

  regenerateLink() {
    this.shareLink = '';
    this.generateIntegration();
  }

  copyLink() {
    navigator.clipboard?.writeText(this.shareLink).then(() => {
      this.linkCopied = true;
      setTimeout(() => (this.linkCopied = false), 1500);
    });
  }

  copyCode() {
    navigator.clipboard?.writeText(this.embedSnippet).then(() => {
      this.codeCopied = true;
      setTimeout(() => (this.codeCopied = false), 1500);
    });
  }

  downloadQr() {
    const a = document.createElement('a');
    a.href = this.qrCodeUrl;
    a.download = 'form-qr-code.png';
    a.target = '_blank';
    a.click();
  }

  publishForm() {
    console.log('Publishing form', { fields: this.fields, link: this.shareLink });
  }
}