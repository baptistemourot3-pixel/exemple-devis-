// Application "Calcul de prix" avec devis — React Native (Expo)
//
// Version SANS module supplémentaire : rien à installer, aucune dépendance à ajouter.
//
// 1. Tu crées tes articles (nom, prix, unité).
// 2. Tu choisis les quantités : le total s'additionne en bas de l'écran.
// 3. Tu appuies sur "Faire le devis" : le devis s'affiche (HT, TVA, TTC)
//    et tu peux l'envoyer (WhatsApp, SMS, e-mail…) avec le bouton "Envoyer le devis".
//
// Attention : sans module de sauvegarde, les articles sont effacés quand on ferme l'appli.
//
// Pour l'essayer :
//   1. Va sur https://snack.expo.dev
//   2. Remplace TOUT le contenu de App.js par ce fichier
//   3. Scanne le QR code avec l'appli "Expo Go" sur ton téléphone

import React, { useState } from 'react';
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Modal, Alert, KeyboardAvoidingView, Platform, Share,
} from 'react-native';

// ---------- Petites fonctions utiles ----------
const versNombre = (t) => parseFloat(String(t).replace(/\s/g, '').replace(',', '.'));
const enEuros = (n) => n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
const joli = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');
const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const dateLongue = (d) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const deuxChiffres = (n) => String(n).padStart(2, '0');

const TAUX_TVA = [20, 10, 5.5, 0];

export default function App() {
  const [articles, setArticles] = useState([]);   // [{ id, nom, prix, unite }]
  const [quantites, setQuantites] = useState({}); // { idArticle: "3" }
  const [infos, setInfos] = useState({ entreprise: '', client: '', tva: 20, validite: 30 });
  const [ecran, setEcran] = useState('articles'); // 'articles' ou 'devis'
  const [fenetre, setFenetre] = useState(null);   // article ouvert dans la fenêtre (null = fermée)
  const [devis, setDevis] = useState(null);       // { numero, date }

  // ---------- Calculs ----------
  const lignes = articles
    .map((a) => ({ ...a, q: versNombre(quantites[a.id]) }))
    .filter((l) => l.q > 0)
    .map((l) => ({ ...l, total: l.q * l.prix }));
  const totalHT = lignes.reduce((somme, l) => somme + l.total, 0);
  const montantTVA = (totalHT * infos.tva) / 100;
  const totalTTC = totalHT + montantTVA;

  // ---------- Actions ----------
  const changerQuantite = (id, delta) => {
    const q = versNombre(quantites[id]) || 0;
    setQuantites({ ...quantites, [id]: joli(Math.max(0, q + delta)) });
  };

  const enregistrerArticle = (a) => {
    if (articles.some((x) => x.id === a.id)) setArticles(articles.map((x) => (x.id === a.id ? a : x)));
    else setArticles([...articles, a]);
    setFenetre(null);
  };

  const supprimerArticle = (id) => {
    setArticles(articles.filter((x) => x.id !== id));
    const q = { ...quantites };
    delete q[id];
    setQuantites(q);
    setFenetre(null);
  };

  const ouvrirDevis = () => {
    const d = new Date();
    const numero = `${d.getFullYear()}${deuxChiffres(d.getMonth() + 1)}${deuxChiffres(d.getDate())}-${deuxChiffres(d.getHours())}${deuxChiffres(d.getMinutes())}`;
    setDevis({ numero, date: d });
    setEcran('devis');
  };

  const nouveauDevis = () => {
    setQuantites({});
    setInfos({ ...infos, client: '' });
    setEcran('articles');
  };

  // ---------- Texte du devis (pour l'envoyer) ----------
  const texteDevis = () => {
    const fin = new Date(devis.date);
    fin.setDate(fin.getDate() + (infos.validite || 30));
    const t = [
      `DEVIS N° ${devis.numero}`,
      `Date : ${dateLongue(devis.date)}`,
      `Valable jusqu'au ${dateLongue(fin)}`,
      '',
    ];
    if (infos.entreprise.trim()) t.push('De :', infos.entreprise.trim(), '');
    if (infos.client.trim()) t.push('Pour :', infos.client.trim(), '');
    lignes.forEach((l) => {
      t.push(`- ${l.nom} : ${joli(l.q)}${l.unite ? ' ' + l.unite : ''} x ${enEuros(l.prix)} = ${enEuros(l.total)}`);
    });
    t.push('');
    if (infos.tva) {
      t.push(`Total HT : ${enEuros(totalHT)}`);
      t.push(`TVA ${joli(infos.tva)} % : ${enEuros(montantTVA)}`);
      t.push(`TOTAL TTC : ${enEuros(totalTTC)}`);
    } else {
      t.push(`TOTAL : ${enEuros(totalHT)}`);
      t.push('TVA non applicable, art. 293 B du CGI');
    }
    t.push('', 'Bon pour accord, date et signature du client :');
    return t.join('\n');
  };

  const envoyerDevis = async () => {
    try {
      await Share.share({ message: texteDevis(), title: `Devis ${devis.numero}` });
    } catch (e) {
      Alert.alert('Oups', "Le devis n'a pas pu être partagé.");
    }
  };

  // ---------- Écran du devis ----------
  if (ecran === 'devis' && devis) {
    return (
      <SafeAreaView style={styles.page}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
            <TouchableOpacity onPress={() => setEcran('articles')}>
              <Text style={styles.lien}>← Modifier les quantités</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Tes coordonnées</Text>
            <TextInput style={[styles.champ, styles.multi]} multiline value={infos.entreprise}
              onChangeText={(t) => setInfos({ ...infos, entreprise: t })}
              placeholder="Nom ou entreprise, adresse, téléphone, SIRET…" />

            <Text style={styles.label}>Client</Text>
            <TextInput style={[styles.champ, styles.multi]} multiline value={infos.client}
              onChangeText={(t) => setInfos({ ...infos, client: t })}
              placeholder="Nom et adresse du client" />

            <Text style={styles.label}>TVA</Text>
            <View style={styles.puces}>
              {TAUX_TVA.map((taux) => (
                <TouchableOpacity key={taux} onPress={() => setInfos({ ...infos, tva: taux })}
                  style={[styles.puce, infos.tva === taux && styles.puceActive]}>
                  <Text style={[styles.puceTexte, infos.tva === taux && styles.puceTexteActif]}>
                    {taux ? `${joli(taux)} %` : 'Sans TVA'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Aperçu du devis */}
            <View style={styles.feuille}>
              <View style={styles.ligneEntre}>
                <Text style={styles.devisTitre}>Devis</Text>
                <Text style={styles.petitDroite}>N° {devis.numero}{'\n'}{dateLongue(devis.date)}</Text>
              </View>
              <View style={[styles.ligneEntre, { marginVertical: 14 }]}>
                <View style={{ flex: 1 }}><Text style={styles.gris}>De</Text><Text>{infos.entreprise || '—'}</Text></View>
                <View style={{ flex: 1 }}><Text style={styles.gris}>Pour</Text><Text>{infos.client || '—'}</Text></View>
              </View>
              {lignes.map((l) => (
                <View key={l.id} style={styles.ligneDevis}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '600' }}>{l.nom}</Text>
                    <Text style={styles.gris}>{joli(l.q)} {l.unite} × {enEuros(l.prix)}</Text>
                  </View>
                  <Text style={{ fontWeight: '600' }}>{enEuros(l.total)}</Text>
                </View>
              ))}
              {infos.tva ? (
                <>
                  <View style={styles.ligneEntre}><Text>Total HT</Text><Text>{enEuros(totalHT)}</Text></View>
                  <View style={styles.ligneEntre}><Text>TVA {joli(infos.tva)} %</Text><Text>{enEuros(montantTVA)}</Text></View>
                </>
              ) : null}
              <View style={[styles.ligneEntre, styles.grandTotal]}>
                <Text style={styles.grandTotalTexte}>{infos.tva ? 'Total TTC' : 'Total'}</Text>
                <Text style={styles.grandTotalTexte}>{enEuros(totalTTC)}</Text>
              </View>
              {!infos.tva && <Text style={[styles.gris, { textAlign: 'right' }]}>TVA non applicable, art. 293 B du CGI</Text>}
            </View>

            <TouchableOpacity style={styles.boutonRouge} onPress={envoyerDevis}>
              <Text style={styles.boutonRougeTexte}>Envoyer le devis</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.boutonClair} onPress={nouveauDevis}>
              <Text style={styles.boutonClairTexte}>Nouveau devis</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ---------- Écran des articles ----------
  return (
    <SafeAreaView style={styles.page}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
          <Text style={styles.titre}>Calcul de prix</Text>

          <View style={styles.ligneEntre}>
            <Text style={styles.sousTitre}>Mes articles</Text>
            <TouchableOpacity style={styles.boutonClairPetit} onPress={() => setFenetre({})}>
              <Text style={styles.boutonClairTexte}>+ Article</Text>
            </TouchableOpacity>
          </View>

          {articles.length === 0 && (
            <View style={styles.vide}>
              <Text style={styles.videTitre}>Aucun article pour l'instant</Text>
              <Text style={styles.videTexte}>
                Ajoute tes articles avec leur prix. Ensuite, choisis les quantités : le total s'additionne tout seul.
              </Text>
            </View>
          )}

          {articles.map((a) => {
            const q = versNombre(quantites[a.id]);
            return (
              <View key={a.id} style={styles.article}>
                <TouchableOpacity style={{ flex: 1 }} onPress={() => setFenetre(a)}>
                  <Text style={styles.articleNom}>{a.nom}</Text>
                  <Text style={styles.gris}>{enEuros(a.prix)}{a.unite ? ` / ${a.unite}` : ''}</Text>
                  {q > 0 && <Text style={styles.sousTotal}>{enEuros(q * a.prix)}</Text>}
                </TouchableOpacity>
                <View style={styles.compteur}>
                  <TouchableOpacity style={styles.bouton} onPress={() => changerQuantite(a.id, -1)}>
                    <Text style={styles.boutonTexte}>−</Text>
                  </TouchableOpacity>
                  <TextInput style={styles.champQuantite} value={quantites[a.id] || ''} placeholder="0"
                    keyboardType="decimal-pad" onChangeText={(t) => setQuantites({ ...quantites, [a.id]: t })} />
                  <TouchableOpacity style={styles.bouton} onPress={() => changerQuantite(a.id, 1)}>
                    <Text style={styles.boutonTexte}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
          {articles.length > 0 && <Text style={[styles.gris, { marginTop: 10 }]}>Touche un article pour le modifier ou le supprimer.</Text>}
        </ScrollView>

        {/* Barre du total, toujours visible en bas */}
        <View style={styles.barre}>
          <View>
            <Text style={styles.barreLabel}>Total HT · {lignes.length} article{lignes.length > 1 ? 's' : ''}</Text>
            <Text style={styles.barreTotal}>{enEuros(totalHT)}</Text>
          </View>
          <TouchableOpacity style={[styles.boutonDevis, !lignes.length && { opacity: 0.4 }]}
            disabled={!lignes.length} onPress={ouvrirDevis}>
            <Text style={styles.boutonRougeTexte}>Faire le devis</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {fenetre && (
        <FenetreArticle article={fenetre} onEnregistrer={enregistrerArticle}
          onSupprimer={supprimerArticle} onFermer={() => setFenetre(null)} />
      )}
    </SafeAreaView>
  );
}

// ---------- Fenêtre pour créer / modifier un article ----------
function FenetreArticle({ article, onEnregistrer, onSupprimer, onFermer }) {
  const [nom, setNom] = useState(article.nom || '');
  const [prix, setPrix] = useState(article.prix != null ? joli(article.prix) : '');
  const [unite, setUnite] = useState(article.unite || '');
  const [erreur, setErreur] = useState('');

  const valider = () => {
    const p = versNombre(prix);
    if (!nom.trim()) return setErreur("Donne un nom à l'article.");
    if (isNaN(p) || p < 0) return setErreur('Entre un prix valide, par exemple 12,50.');
    onEnregistrer({ id: article.id || nouvelId(), nom: nom.trim(), prix: p, unite: unite.trim() });
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onFermer}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fond}>
        <View style={styles.fenetre}>
          <Text style={styles.sousTitre}>{article.id ? "Modifier l'article" : 'Nouvel article'}</Text>
          <Text style={styles.label}>Nom</Text>
          <TextInput style={styles.champ} value={nom} onChangeText={setNom} placeholder="Ex. : Peinture murale" />
          <Text style={styles.label}>Prix unitaire HT (€)</Text>
          <TextInput style={styles.champ} value={prix} onChangeText={setPrix} keyboardType="decimal-pad" placeholder="0,00" />
          <Text style={styles.label}>Unité (facultatif)</Text>
          <TextInput style={styles.champ} value={unite} onChangeText={setUnite} placeholder="m², heure, pièce, kg…" />
          {!!erreur && <Text style={styles.erreur}>{erreur}</Text>}
          <View style={[styles.ligneEntre, { marginTop: 12 }]}>
            {article.id ? (
              <TouchableOpacity onPress={() => onSupprimer(article.id)}>
                <Text style={styles.supprimer}>Supprimer</Text>
              </TouchableOpacity>
            ) : <View />}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={styles.boutonClairPetit} onPress={onFermer}>
                <Text style={styles.boutonClairTexte}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.boutonNoir} onPress={valider}>
                <Text style={styles.boutonRougeTexte}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------- Styles ----------
const ROUGE = '#e3120b';
const ENCRE = '#121212';
const BORD = '#c9d6dc';
const PALE = '#e3ecf0';

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff' },
  contenu: { padding: 20, paddingBottom: 40 },
  titre: { fontSize: 32, fontWeight: '700', color: ENCRE, marginBottom: 16 },
  sousTitre: { fontSize: 22, fontWeight: '700', color: ENCRE },
  label: { fontSize: 14, fontWeight: '600', color: ENCRE, marginTop: 12, marginBottom: 6 },
  gris: { color: '#5b6b73', fontSize: 14 },
  lien: { color: '#2e6f8e', fontSize: 16, fontWeight: '500', paddingVertical: 8 },
  ligneEntre: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },

  vide: { backgroundColor: PALE, borderRadius: 16, padding: 22, marginTop: 14, alignItems: 'center' },
  videTitre: { fontSize: 20, fontWeight: '700', color: ENCRE, marginBottom: 6 },
  videTexte: { color: ENCRE, textAlign: 'center' },

  article: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderColor: BORD },
  articleNom: { fontSize: 17, fontWeight: '600', color: ENCRE },
  sousTotal: { color: ROUGE, fontWeight: '700', marginTop: 2 },
  compteur: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: BORD, borderRadius: 12, overflow: 'hidden' },
  bouton: { width: 44, height: 44, backgroundColor: PALE, alignItems: 'center', justifyContent: 'center' },
  boutonTexte: { fontSize: 22, color: ENCRE },
  champQuantite: { width: 56, textAlign: 'center', fontSize: 17, fontWeight: '600', color: ENCRE },

  barre: { backgroundColor: ENCRE, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  barreLabel: { color: '#fff', opacity: 0.8, fontSize: 13 },
  barreTotal: { color: '#fff', fontSize: 26, fontWeight: '700' },
  boutonDevis: { backgroundColor: ROUGE, borderRadius: 24, paddingVertical: 13, paddingHorizontal: 20 },

  champ: { borderWidth: 1.5, borderColor: BORD, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: ENCRE },
  multi: { minHeight: 70, textAlignVertical: 'top' },
  puces: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  puce: { borderWidth: 1.5, borderColor: BORD, borderRadius: 22, paddingVertical: 9, paddingHorizontal: 14 },
  puceActive: { backgroundColor: ENCRE, borderColor: ENCRE },
  puceTexte: { color: ENCRE },
  puceTexteActif: { color: '#fff' },

  feuille: { borderWidth: 1, borderColor: PALE, borderRadius: 8, padding: 16, marginTop: 20, backgroundColor: '#fff',
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  devisTitre: { fontSize: 28, fontWeight: '700', color: ENCRE, borderLeftWidth: 6, borderLeftColor: ROUGE, paddingLeft: 8 },
  petitDroite: { textAlign: 'right', fontSize: 13, color: ENCRE },
  ligneDevis: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderColor: PALE, marginBottom: 6 },
  grandTotal: { borderTopWidth: 2, borderColor: ENCRE, marginTop: 8, paddingTop: 8 },
  grandTotalTexte: { fontSize: 22, fontWeight: '700', color: ROUGE },

  boutonRouge: { backgroundColor: ROUGE, borderRadius: 24, paddingVertical: 15, alignItems: 'center', marginTop: 20 },
  boutonRougeTexte: { color: '#fff', fontSize: 16, fontWeight: '600' },
  boutonClair: { borderWidth: 1.5, borderColor: BORD, borderRadius: 24, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  boutonClairPetit: { borderWidth: 1.5, borderColor: BORD, borderRadius: 22, paddingVertical: 9, paddingHorizontal: 16 },
  boutonClairTexte: { color: ENCRE, fontSize: 16, fontWeight: '500' },
  boutonNoir: { backgroundColor: ENCRE, borderRadius: 22, paddingVertical: 10, paddingHorizontal: 16 },

  fond: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  fenetre: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  erreur: { color: ROUGE, marginTop: 8 },
  supprimer: { color: ROUGE, fontSize: 16, fontWeight: '500' },
});
