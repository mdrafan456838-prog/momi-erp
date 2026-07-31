'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BadgeDollarSign,
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  Package,
  Plus,
  Printer,
  Search,
  Sparkles,
  Users,
  Wallet,
  Warehouse,
} from 'lucide-react';
import { LOGO_BASE64, HEADER_WORDMARK_BASE64, FOOTER_STRIP_BASE64 } from './momi-assets';

type ModuleKey = 'dashboard' | 'sales' | 'inventory' | 'finance' | 'documents' | 'hr';
type DocType = 'quotation' | 'bill' | 'challan';
type SectorType = 'shop' | 'tv' | 'individual';

type InventoryItem = {
  name: string;
  sku: string;
  stock: number;
  status: 'Healthy' | 'Low' | 'Critical';
};

type ActivityItem = {
  title: string;
  subtitle: string;
  meta: string;
};

type SectorEntity = { name: string; address: string };
type SectorEntities = Record<SectorType, SectorEntity[]>;

const modules: Array<{ key: ModuleKey; label: string; icon: typeof Activity }> = [
  { key: 'dashboard', label: 'Dashboard', icon: Activity },
  { key: 'sales', label: 'Sales', icon: BadgeDollarSign },
  { key: 'inventory', label: 'Inventory', icon: Warehouse },
  { key: 'finance', label: 'Finance', icon: Wallet },
  { key: 'documents', label: 'Documents', icon: FileText },
  { key: 'hr', label: 'HR', icon: BriefcaseBusiness },
];

const summaryCards = [
  { label: 'Revenue', value: '৳ 1.84 Cr', delta: '+12.4%', tone: 'emerald' },
  { label: 'Orders', value: '1,284', delta: '+8.1%', tone: 'blue' },
  { label: 'Receivables', value: '৳ 18.6 L', delta: '-3.2%', tone: 'amber' },
  { label: 'Active Clients', value: '312', delta: '+5.0%', tone: 'violet' },
];

const inventoryRows: InventoryItem[] = [
  { name: 'Camera Tripod Pro', sku: 'CTP-102', stock: 94, status: 'Healthy' },
  { name: 'Studio LED Panel', sku: 'SLP-208', stock: 11, status: 'Low' },
  { name: 'Wireless Mic Kit', sku: 'WMK-417', stock: 3, status: 'Critical' },
];

const activityFeed: ActivityItem[] = [
  { title: 'Quotation approved', subtitle: 'Client: Camera Zone', meta: '8 mins ago' },
  { title: 'Stock transfer completed', subtitle: 'Warehouse A → Warehouse B', meta: '36 mins ago' },
  { title: 'Invoice sent', subtitle: 'Retail invoice #INV-1048', meta: '1 hr ago' },
];

const SECTOR_LABELS: Record<SectorType, string> = {
  shop: 'Shop',
  tv: 'Television & Newspaper',
  individual: 'Individuals & Institutions',
};

const SECTOR_ADD_LABELS: Record<SectorType, string> = {
  shop: 'Add Shop',
  tv: 'Add Television / Newspaper',
  individual: 'Add Individual / Institution',
};

const SECTOR_NAME_PLACEHOLDER: Record<SectorType, string> = {
  shop: 'e.g. Camera Zone, Camera Bazar, Champion Electronics',
  tv: 'e.g. RTV, NTV, ATN Bangla, Maasranga TV',
  individual: 'e.g. Person / Company / Institution name',
};

const SECTOR_STORAGE_KEY = 'momi_sector_entities_v1';

export default function HomePage() {
  const [isPwaMode, setIsPwaMode] = useState(false);
  const [activeModule, setActiveModule] = useState<ModuleKey>('documents');
  const [activeTab, setActiveTab] = useState<DocType>('quotation');
  const [items, setItems] = useState([
    { sl: 1, description: 'Camera tripod with bag', qty: 2, unitPrice: 4500, total: 9000 },
    { sl: 2, description: 'Studio LED light', qty: 1, unitPrice: 18500, total: 18500 },
  ]);
  const [customer, setCustomer] = useState('Camera Zone\n84/A, Dhanmondi, Dhaka');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [terms, setTerms] = useState('• VAT and AIT are not included.\n• Delivery within 5–7 weeks after confirmation.\n• Validity is 30 days.');
  const [sector, setSector] = useState<SectorType>('shop');
  const [entities, setEntities] = useState<SectorEntities>({ shop: [], tv: [], individual: [] });
  const [selectedEntityName, setSelectedEntityName] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEntityName, setNewEntityName] = useState('');
  const [newEntityAddress, setNewEntityAddress] = useState('');

  const grossTotal = useMemo(() => items.reduce((sum, item) => sum + item.total, 0), [items]);

  useEffect(() => {
    const checkMode = () => {
      const displayMode = window.matchMedia('(display-mode: standalone)').matches;
      const isInstalled = (window.navigator as any).standalone === true;
      setIsPwaMode(displayMode || isInstalled);
    };

    try {
      const saved = window.localStorage.getItem(SECTOR_STORAGE_KEY);
      if (saved) setEntities(JSON.parse(saved));
    } catch {
      // ignore malformed storage
    }

    checkMode();
    window.addEventListener('resize', checkMode);
    return () => window.removeEventListener('resize', checkMode);
  }, []);

  const persistEntities = (updated: SectorEntities) => {
    setEntities(updated);
    try {
      window.localStorage.setItem(SECTOR_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  };

  const handleSectorChange = (s: SectorType) => {
    setSector(s);
    setSelectedEntityName('');
    setShowAddForm(false);
  };

  const handleSelectEntity = (name: string) => {
    setSelectedEntityName(name);
    if (!name) return;
    const found = entities[sector].find((entity) => entity.name === name);
    if (found) {
      setCustomer(found.address ? `${found.name}\n${found.address}` : found.name);
    }
  };

  const handleAddEntity = () => {
    if (!newEntityName.trim()) return;
    const updated: SectorEntities = {
      ...entities,
      [sector]: [...entities[sector], { name: newEntityName.trim(), address: newEntityAddress.trim() }],
    };
    persistEntities(updated);
    setSelectedEntityName(newEntityName.trim());
    setCustomer(newEntityAddress.trim() ? `${newEntityName.trim()}\n${newEntityAddress.trim()}` : newEntityName.trim());
    setNewEntityName('');
    setNewEntityAddress('');
    setShowAddForm(false);
  };

  const addRow = () => {
    setItems((current) => [...current, { sl: current.length + 1, description: '', qty: 1, unitPrice: 0, total: 0 }]);
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const parsedValue = field === 'qty' || field === 'unitPrice' ? Number(value) : value;
    setItems((current) => {
      const next = [...current];
      const selected = next[index];
      const updated = { ...selected, [field]: parsedValue } as (typeof current)[number];
      if (field === 'qty' || field === 'unitPrice') {
        const qty = field === 'qty' ? Number(parsedValue) : selected.qty;
        const unitPrice = field === 'unitPrice' ? Number(parsedValue) : selected.unitPrice;
        updated.total = qty * unitPrice;
      }
      next[index] = updated;
      return next;
    });
  };

  const isChallan = activeTab === 'challan';

  const numberToWords = (num: number) => {
    if (num === 0) return 'ZERO TAKA ONLY';

    const ones = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
    const teens = ['TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
    const tens = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];

    const convertBelowThousand = (value: number) => {
      const words: string[] = [];
      if (value >= 100) {
        words.push(`${ones[Math.floor(value / 100)]} HUNDRED`);
        value %= 100;
      }
      if (value >= 20) {
        words.push(tens[Math.floor(value / 10)]);
        if (value % 10 > 0) words.push(ones[value % 10]);
      } else if (value >= 10) {
        words.push(teens[value - 10]);
      } else if (value > 0) {
        words.push(ones[value]);
      }
      return words.join(' ').trim();
    };

    const groups = [
      { value: 10000000, label: 'CRORE' },
      { value: 100000, label: 'LAKH' },
      { value: 1000, label: 'THOUSAND' },
      { value: 1, label: '' },
    ];

    const parts: string[] = [];
    let remainder = num;

    for (const group of groups) {
      const groupValue = Math.floor(remainder / group.value);
      remainder %= group.value;
      if (groupValue > 0) {
        const text = convertBelowThousand(groupValue);
        parts.push(group.label ? `${text} ${group.label}` : text);
      }
    }

    const formatted = parts.length > 1 ? `${parts.slice(0, -1).join(' ')} & ${parts[parts.length - 1]}` : parts[0];
    return `${formatted} TAKA ONLY`;
  };

  const prefixMap: Record<DocType, string> = {
    quotation: 'QUO',
    bill: 'BILL',
    challan: 'CH',
  };

  const getNextDocNumber = (type: DocType) => {
    const year = new Date().getFullYear();
    const storageKey = `momi_doc_counter_${type}_${year}`;
    const current = parseInt(window.localStorage.getItem(storageKey) || '0', 10);
    const next = current + 1;
    window.localStorage.setItem(storageKey, next.toString());
    const padded = next.toString().padStart(4, '0');
    return `${prefixMap[type]}-${year}-${padded}`;
  };

  const buildPDF = async (withLetterhead: boolean) => {
    const { jsPDF } = await import('jspdf');
    const autoTableModule = await import('jspdf-autotable');
    const autoTable = autoTableModule.default;

    const doc = new jsPDF('p', 'pt', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const docNumber = getNextDocNumber(activeTab);

    const drawHeaderFooter = () => {
      const wmSize = 340;
      doc.saveGraphicsState();
      // @ts-ignore
      doc.setGState(new (doc as any).GState({ opacity: 0.06 }));
      doc.addImage(LOGO_BASE64, 'PNG', (pageWidth - wmSize) / 2, (pageHeight - wmSize) / 2, wmSize, wmSize);
      doc.restoreGraphicsState();

      doc.addImage(LOGO_BASE64, 'PNG', 38, 18, 68, 68);
      const wmWordW = 400;
      const wmWordH = wmWordW * (40 / 589);
      doc.addImage(HEADER_WORDMARK_BASE64, 'PNG', (pageWidth - wmWordW) / 2, 26, wmWordW, wmWordH);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(20, 20, 20);
      doc.text("IMPORTER & MANUFACTURER'S REPRESENTATIVE", pageWidth / 2, 68, { align: 'center' });
      doc.text('83/A, BANGABANDHU NATIONAL STADIUM MARKET, DHAKA-1000, BANGLADESH', pageWidth / 2, 80, { align: 'center' });

      doc.setFillColor(0, 32, 96);
      doc.rect(40, 88, pageWidth - 80, 2.5, 'F');

      doc.setFontSize(9);
      doc.setTextColor(0, 32, 96);
      doc.text('PHONE: 02226-640789   |   E-mail: momin050365@gmail.com', pageWidth / 2, 100, { align: 'center' });

      const footerW = 260;
      const footerH = footerW * (39 / 525);
      doc.addImage(FOOTER_STRIP_BASE64, 'PNG', (pageWidth - footerW) / 2, pageHeight - 55, footerW, footerH);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(60, 60, 60);
      doc.text('BROADCAST EQUIPMENT', pageWidth / 2, pageHeight - 20, { align: 'center' });
    };

    const titleY = withLetterhead ? 128 : 50;
    if (withLetterhead) drawHeaderFooter();

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(20, 20, 20);
    const title = activeTab.toUpperCase();
    doc.text(title, pageWidth / 2, titleY, { align: 'center' });
    const titleWidth = doc.getTextWidth(title);
    doc.setLineWidth(1);
    doc.line((pageWidth - titleWidth) / 2, titleY + 3, (pageWidth + titleWidth) / 2, titleY + 3);

    const infoY = titleY + 26;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(0, 0, 0);
    doc.text(`No: ${docNumber}`, 40, infoY);
    doc.text(`Date: ${date}`, pageWidth - 40, infoY, { align: 'right' });
    doc.text('To,', 40, infoY + 18);
    doc.text(customer || 'Customer Name & Address', 40, infoY + 32);

    const tableStartY = infoY + 52;

    const head = isChallan ? [['S/L', 'Product Name', 'Qty']] : [['SL', 'Description', 'Qty', 'Unit Price', 'Total Price']];
    const body = isChallan
      ? items.map((item) => [item.sl.toString(), item.description || '-', item.qty.toString()])
      : items.map((item) => [
          item.sl.toString(),
          item.description || '-',
          item.qty.toString(),
          item.unitPrice.toLocaleString(),
          item.total.toLocaleString(),
        ]);
    const columnStyles = isChallan
      ? {
          0: { cellWidth: 40, halign: 'center' as const },
          1: { cellWidth: 400 },
          2: { cellWidth: 75, halign: 'center' as const },
        }
      : {
          0: { cellWidth: 40, halign: 'center' as const },
          1: { cellWidth: 220 },
          2: { cellWidth: 60, halign: 'center' as const },
          3: { cellWidth: 100, halign: 'right' as const },
          4: { cellWidth: 100, halign: 'right' as const },
        };

    autoTable(doc, {
      startY: tableStartY,
      head,
      body,
      theme: 'grid',
      headStyles: { fillColor: [0, 32, 96], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 6 },
      columnStyles: columnStyles as any,
      margin: { left: 40, right: 40, top: withLetterhead ? 130 : 40, bottom: withLetterhead ? 70 : 40 },
      didDrawPage: () => {
        if (withLetterhead) drawHeaderFooter();
      },
    });

    let y = (doc as any).lastAutoTable.finalY + 25;
    const sigY = withLetterhead ? pageHeight - 115 : pageHeight - 60;

    const ensureSpace = (needed: number) => {
      if (y + needed > sigY - 30) {
        doc.addPage();
        if (withLetterhead) drawHeaderFooter();
        y = withLetterhead ? 130 : 40;
      }
    };

    if (!isChallan) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      ensureSpace(20);
      doc.text('Gross Total', 400, y);
      doc.text(`${grossTotal.toLocaleString()}/-`, 535, y, { align: 'right' });

      y += 22;
      doc.setFont('helvetica', 'normal');
      ensureSpace(20);
      doc.text(`TOTAL (IN WORDS): ${numberToWords(grossTotal)}`, 40, y);

      y += 28;
      ensureSpace(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Terms & Conditions:', 40, y);
      doc.setFont('helvetica', 'normal');
      terms.split('\n').forEach((line, i) => {
        ensureSpace(18);
        doc.text(line, 50, y + 16 + i * 15);
      });
      y += 16 + terms.split('\n').length * 15;
    }

    if (y + 50 > sigY) {
      doc.addPage();
      if (withLetterhead) drawHeaderFooter();
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text('Thank You', 40, sigY);

    const line2Y = sigY + 50;
    if (activeTab === 'quotation') {
      doc.setFont('helvetica', 'bold');
      doc.text('M. A. Momin', 40, line2Y);
    } else if (activeTab === 'bill') {
      doc.setFont('helvetica', 'normal');
      doc.text('Authorized Signature', 40, line2Y);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.text('Authorized Signature', 40, line2Y);
      const sigLabel = "Receiver's Signature";
      const sigX = pageWidth - 40;
      doc.text(sigLabel, sigX, line2Y, { align: 'right' });
      const sigWidth = doc.getTextWidth(sigLabel);
      doc.setLineWidth(0.75);
      doc.line(sigX - sigWidth, line2Y + 2, sigX, line2Y + 2);
    }

    return { doc, docNumber };
  };

  const downloadPDF = async (withLetterhead: boolean) => {
    const { doc, docNumber } = await buildPDF(withLetterhead);
    const suffix = withLetterhead ? '' : '_blank';
    doc.save(`${activeTab}_${docNumber}${suffix}_${date}.pdf`);
    alert(`PDF downloaded successfully! (${docNumber})`);
  };

  const dataUriToUint8Array = (dataUri: string) => {
    const base64 = dataUri.split(',')[1];
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };

  const buildWord = async (withLetterhead: boolean) => {
    const {
      Document,
      Packer,
      Paragraph,
      TextRun,
      Table,
      TableRow,
      TableCell,
      WidthType,
      AlignmentType,
      BorderStyle,
      ImageRun,
      Header,
      Footer,
      ShadingType,
    } = await import('docx');

    const docNumber = getNextDocNumber(activeTab);
    const title = activeTab.toUpperCase();

    const noBorders = {
      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    };

    const headerChildren = withLetterhead
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new ImageRun({
                data: dataUriToUint8Array(HEADER_WORDMARK_BASE64),
                transformation: { width: 340, height: Math.round(340 * (40 / 589)) },
                type: 'png',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: "IMPORTER & MANUFACTURER'S REPRESENTATIVE", size: 18 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: '83/A, BANGABANDHU NATIONAL STADIUM MARKET, DHAKA-1000, BANGLADESH',
                size: 18,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { bottom: { style: BorderStyle.SINGLE, size: 20, color: '002060' } },
            children: [new TextRun({ text: '' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'PHONE: 02226-640789   |   E-mail: momin050365@gmail.com',
                size: 16,
                color: '002060',
              }),
            ],
          }),
        ]
      : [];

    const footerChildren = withLetterhead
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new ImageRun({
                data: dataUriToUint8Array(FOOTER_STRIP_BASE64),
                transformation: { width: 260, height: Math.round(260 * (39 / 525)) },
                type: 'png',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: 'BROADCAST EQUIPMENT', bold: true, size: 16 })],
          }),
        ]
      : [];

    const headerCell = (text: string) =>
      new TableCell({
        shading: { type: ShadingType.CLEAR, fill: '002060' },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text, bold: true, color: 'FFFFFF' })],
          }),
        ],
      });
    const bodyCell = (text: string, align: (typeof AlignmentType)[keyof typeof AlignmentType] = AlignmentType.LEFT) =>
      new TableCell({
        children: [new Paragraph({ alignment: align, children: [new TextRun({ text })] })],
      });

    const tableRows = isChallan
      ? [
          new TableRow({ children: [headerCell('S/L'), headerCell('Product Name'), headerCell('Qty')] }),
          ...items.map((item) =>
            new TableRow({
              children: [
                bodyCell(item.sl.toString(), AlignmentType.CENTER),
                bodyCell(item.description || '-'),
                bodyCell(item.qty.toString(), AlignmentType.CENTER),
              ],
            })
          ),
        ]
      : [
          new TableRow({
            children: [
              headerCell('SL'),
              headerCell('Description'),
              headerCell('Qty'),
              headerCell('Unit Price'),
              headerCell('Total Price'),
            ],
          }),
          ...items.map((item) =>
            new TableRow({
              children: [
                bodyCell(item.sl.toString(), AlignmentType.CENTER),
                bodyCell(item.description || '-'),
                bodyCell(item.qty.toString(), AlignmentType.CENTER),
                bodyCell(item.unitPrice.toLocaleString(), AlignmentType.RIGHT),
                bodyCell(item.total.toLocaleString(), AlignmentType.RIGHT),
              ],
            })
          ),
        ];

    const colWidths = isChallan ? [700, 6500, 1826] : [700, 4200, 1000, 1500, 1626];

    const table = new Table({
      width: { size: 9026, type: WidthType.DXA },
      columnWidths: colWidths,
      rows: tableRows,
    });

    const bodyChildren: any[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: '000000' } },
        children: [new TextRun({ text: title, bold: true, size: 30 })],
      }),
      new Paragraph({ text: '', spacing: { after: 200 } }),
      new Paragraph({ children: [new TextRun({ text: `No: ${docNumber}` })] }),
      new Paragraph({ children: [new TextRun({ text: `Date: ${date}` })] }),
      new Paragraph({ children: [new TextRun({ text: 'To,' })] }),
      new Paragraph({ children: [new TextRun({ text: customer || 'Customer Name & Address' })] }),
      new Paragraph({ text: '', spacing: { after: 150 } }),
      table,
      new Paragraph({ text: '', spacing: { after: 150 } }),
    ];

    if (!isChallan) {
      bodyChildren.push(
        new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: `Gross Total: ${grossTotal.toLocaleString()}/-`, bold: true })],
        }),
        new Paragraph({ children: [new TextRun({ text: `TOTAL (IN WORDS): ${numberToWords(grossTotal)}` })] }),
        new Paragraph({ text: '', spacing: { after: 100 } }),
        new Paragraph({ children: [new TextRun({ text: 'Terms & Conditions:', bold: true })] }),
        ...terms.split('\n').map((line) => new Paragraph({ children: [new TextRun({ text: line })] }))
      );
    }

    bodyChildren.push(new Paragraph({ text: '', spacing: { before: 1600 } }));
    bodyChildren.push(new Paragraph({ children: [new TextRun({ text: 'Thank You' })] }));

    if (activeTab === 'quotation') {
      bodyChildren.push(new Paragraph({ children: [new TextRun({ text: 'M. A. Momin', bold: true })] }));
    } else if (activeTab === 'bill') {
      bodyChildren.push(new Paragraph({ children: [new TextRun({ text: 'Authorized Signature' })] }));
    } else {
      bodyChildren.push(
        new Table({
          width: { size: 9026, type: WidthType.DXA },
          columnWidths: [4513, 4513],
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  borders: noBorders,
                  children: [new Paragraph({ children: [new TextRun({ text: 'Authorized Signature' })] })],
                }),
                new TableCell({
                  borders: noBorders,
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      children: [new TextRun({ text: "Receiver's Signature", underline: {} })],
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }

    const docxDocument = new Document({
      sections: [
        {
          properties: {},
          headers: withLetterhead ? { default: new Header({ children: headerChildren }) } : undefined,
          footers: withLetterhead ? { default: new Footer({ children: footerChildren }) } : undefined,
          children: bodyChildren,
        },
      ],
    });

    const blob = await Packer.toBlob(docxDocument);
    return { blob, docNumber };
  };

  const downloadWord = async (withLetterhead: boolean) => {
    const { blob, docNumber } = await buildWord(withLetterhead);
    const suffix = withLetterhead ? '' : '_blank';
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeTab}_${docNumber}${suffix}_${date}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    alert(`Word file downloaded successfully! (${docNumber})`);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.16),_transparent_32%),linear-gradient(135deg,#f8fbff_0%,#eef4ff_42%,#f9fafb_100%)] px-4 py-6 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className={`overflow-hidden rounded-[28px] border border-slate-200 bg-slate-950 text-white shadow-[0_30px_80px_-25px_rgba(15,23,42,0.55)] ${isPwaMode ? 'border-blue-500/40' : ''}`}>
          <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-end lg:justify-between lg:p-8">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-sm text-slate-200">
                {isPwaMode ? 'Installed app mode' : 'Web app ready'}
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                <Sparkles size={16} /> Enterprise Resource Planning Suite
              </div>
              <h1 className="text-3xl font-semibold sm:text-4xl">MOMI Enterprise Control Center</h1>
              <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
                Run sales, inventories, finance, and documents from a single professional workspace designed for growth.
              </p>
            </div>
            <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3">
              <Search size={18} className="text-slate-400" />
              <input className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500" placeholder="Search clients, invoices, stock..." />
            </div>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="rounded-[24px] border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur">
            <div className="mb-4 px-2">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">Modules</p>
            </div>
            <nav className="space-y-2">
              {modules.map(({ key, label, icon: Icon }) => {
                const active = activeModule === key;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveModule(key)}
                    className={`flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left text-sm font-medium transition ${
                      active ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon size={16} /> {label}
                    </span>
                    <ArrowUpRight size={15} />
                  </button>
                );
              })}
            </nav>
          </aside>

          <main className="space-y-6">
            {activeModule !== 'documents' ? (
              <>
                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {summaryCards.map((card) => (
                    <div key={card.label} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between text-sm text-slate-500">
                        <span>{card.label}</span>
                        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          card.tone === 'emerald'
                            ? 'bg-emerald-50 text-emerald-700'
                            : card.tone === 'blue'
                              ? 'bg-blue-50 text-blue-700'
                              : card.tone === 'amber'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-violet-50 text-violet-700'
                        }`}>{card.delta}</span>
                      </div>
                      <div className="mt-4 text-2xl font-semibold text-slate-900">{card.value}</div>
                    </div>
                  ))}
                </section>

                <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                  <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Operational view</p>
                        <h2 className="mt-1 text-xl font-semibold text-slate-900">{modules.find((m) => m.key === activeModule)?.label} overview</h2>
                      </div>
                      <button className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white">
                        + New {modules.find((m) => m.key === activeModule)?.label}
                      </button>
                    </div>
                    <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                      <div className="flex items-center justify-between text-sm text-slate-600">
                        <span>Delivery performance</span>
                        <span className="font-semibold text-slate-900">94%</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-slate-200">
                        <div className="h-2 w-[94%] rounded-full bg-blue-600" />
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Quick actions</p>
                    <div className="mt-4 space-y-3">
                      {['Create quotation', 'Review inventory', 'Send finance summary'].map((item) => (
                        <div key={item} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3 text-sm text-slate-200">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            ) : (
              <section className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Document workspace</p>
                    <h2 className="mt-1 text-2xl font-semibold text-slate-900">Create quotation, bill, and challan</h2>
                    <p className="mt-2 text-sm text-slate-600">Use the same workflow you used before and download PDF or Word files instantly.</p>
                  </div>
                  <div className="rounded-2xl bg-slate-900 px-4 py-3 text-white">
                    <div className="text-sm text-slate-300">Today</div>
                    <div className="text-lg font-semibold">{date}</div>
                  </div>
                </div>

                <div className="mt-6 mb-6 flex flex-wrap gap-2">
                  {(['quotation', 'bill', 'challan'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${
                        activeTab === tab ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="mb-6 rounded-[20px] border border-slate-200 bg-slate-50 p-4">
                  <label className="text-sm font-semibold text-slate-700">Sector</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(['shop', 'tv', 'individual'] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => handleSectorChange(s)}
                        className={`rounded-full px-3 py-2 text-sm font-medium ${
                          sector === s ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
                        }`}
                      >
                        {SECTOR_LABELS[s]}
                      </button>
                    ))}
                  </div>

                  <label className="mt-4 block text-sm font-semibold text-slate-700">{SECTOR_LABELS[sector]} selection</label>
                  <select
                    value={selectedEntityName}
                    onChange={(e) => handleSelectEntity(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm outline-none"
                  >
                    <option value="">-- Select or type manually --</option>
                    {entities[sector].map((entity) => (
                      <option key={entity.name} value={entity.name}>
                        {entity.name}
                      </option>
                    ))}
                  </select>

                  {!showAddForm ? (
                    <button onClick={() => setShowAddForm(true)} className="mt-3 flex items-center gap-2 text-sm font-medium text-blue-600">
                      <Plus size={16} /> {SECTOR_ADD_LABELS[sector]}
                    </button>
                  ) : (
                    <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
                      <input
                        type="text"
                        placeholder={SECTOR_NAME_PLACEHOLDER[sector]}
                        value={newEntityName}
                        onChange={(e) => setNewEntityName(e.target.value)}
                        className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Address"
                        value={newEntityAddress}
                        onChange={(e) => setNewEntityAddress(e.target.value)}
                        className="mt-2 w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none"
                      />
                      <div className="mt-3 flex gap-2">
                        <button onClick={handleAddEntity} className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white">
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setShowAddForm(false);
                            setNewEntityName('');
                            setNewEntityAddress('');
                          }}
                          className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-4">
                    <label className="text-sm font-semibold text-slate-700">To</label>
                    <textarea
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                      className="mt-2 min-h-[120px] w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm outline-none"
                      placeholder="Customer name and address"
                      rows={5}
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-left text-sm text-slate-700">
                        <th className="border border-slate-200 p-3">SL</th>
                        <th className="border border-slate-200 p-3">Description</th>
                        <th className="border border-slate-200 p-3 text-center">Qty</th>
                        {!isChallan && <th className="border border-slate-200 p-3 text-right">Unit Price</th>}
                        {!isChallan && <th className="border border-slate-200 p-3 text-right">Total Price</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, index) => (
                        <tr key={`${item.sl}-${index}`} className="bg-white text-sm text-slate-700">
                          <td className="border border-slate-200 p-3">{item.sl}</td>
                          <td className="border border-slate-200 p-3">
                            <textarea className="w-full resize-none outline-none" value={item.description} onChange={(e) => updateItem(index, 'description', e.target.value)} rows={2} />
                          </td>
                          <td className="border border-slate-200 p-3 text-center">
                            <input type="number" className="w-20 text-center outline-none" value={item.qty} onChange={(e) => updateItem(index, 'qty', e.target.value)} />
                          </td>
                          {!isChallan && (
                            <td className="border border-slate-200 p-3 text-right">
                              <input type="number" className="w-28 text-right outline-none" value={item.unitPrice} onChange={(e) => updateItem(index, 'unitPrice', e.target.value)} />
                            </td>
                          )}
                          {!isChallan && <td className="border border-slate-200 p-3 text-right font-medium">{item.total.toLocaleString()}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button onClick={addRow} className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600">
                  <Plus size={16} /> Add row
                </button>

                {!isChallan && (
                  <div className="mt-6 flex justify-end">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right">
                      <div className="text-sm text-slate-500">Gross total</div>
                      <div className="text-2xl font-semibold text-slate-900">৳ {grossTotal.toLocaleString()}</div>
                      <div className="mt-2 text-sm text-slate-600">TOTAL (IN WORDS): {numberToWords(grossTotal)}</div>
                    </div>
                  </div>
                )}

                {!isChallan && (
                  <div className="mt-6">
                    <label className="text-sm font-semibold text-slate-700">Terms & conditions</label>
                    <textarea
                      value={terms}
                      onChange={(e) => setTerms(e.target.value)}
                      className="mt-2 min-h-[140px] w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none"
                      rows={5}
                    />
                  </div>
                )}

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-4">
                    <div className="text-sm font-semibold text-slate-700">With letterhead</div>
                    <div className="mt-3 flex gap-3">
                      <button onClick={() => downloadPDF(true)} className="flex-1 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-medium text-white flex items-center justify-center gap-2">
                        <Printer size={16} /> PDF
                      </button>
                      <button onClick={() => downloadWord(true)} className="flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white flex items-center justify-center gap-2">
                        <FileText size={16} /> Word
                      </button>
                    </div>
                  </div>
                  <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-4">
                    <div className="text-sm font-semibold text-slate-700">Blank version</div>
                    <div className="mt-3 flex gap-3">
                      <button onClick={() => downloadPDF(false)} className="flex-1 rounded-2xl bg-slate-600 px-4 py-3 text-sm font-medium text-white flex items-center justify-center gap-2">
                        <Printer size={16} /> PDF
                      </button>
                      <button onClick={() => downloadWord(false)} className="flex-1 rounded-2xl bg-slate-800 px-4 py-3 text-sm font-medium text-white flex items-center justify-center gap-2">
                        <FileText size={16} /> Word
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}