"""Bank Soal CBT AI.
Ekspor dulu bank_soal.json dari portal dosen (tombol JSON di menu Bank Soal), taruh di folder ini.
Format tiap soal: {"mk": mata kuliah, "q": pertanyaan, "o": [opsi], "a": indeks jawaban benar (0-3),
                  "fak": fakultas (opsional), "prodi": program studi (opsional)}"""
import csv, json, os

F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bank_soal.json")


def muat():
    return json.load(open(F, encoding="utf-8")) if os.path.exists(F) else []


def simpan(d):
    json.dump(d, open(F, "w", encoding="utf-8"), indent=2, ensure_ascii=False)


def tambah_soal(d, mk, q, opsi, jawab, fak="", prodi=""):
    if not (0 <= jawab < len(opsi)):
        raise ValueError("Jawaban harus berupa nomor opsi yang valid")
    d.append({"mk": mk, "q": q, "o": opsi, "a": jawab, "fak": fak, "prodi": prodi})
    simpan(d)


def cari_soal(d, kata):
    k = kata.lower()
    return [s for s in d if k in s["q"].lower() or k in s["mk"].lower()]


def ubah_soal(d, i, **perubahan):
    """Ubah field soal ke-i, contoh: ubah_soal(d, 0, q='Pertanyaan baru', a=2)."""
    d[i].update(perubahan)
    simpan(d)


def hapus_soal(d, i):
    d.pop(i)
    simpan(d)


def per_mk(d):
    """Jumlah soal per mata kuliah."""
    hasil = {}
    for s in d:
        hasil[s["mk"]] = hasil.get(s["mk"], 0) + 1
    return hasil


def ekspor_csv(d, nama="bank_soal.csv"):
    with open(os.path.join(os.path.dirname(F), nama), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(["MK", "Pertanyaan", "A", "B", "C", "D", "Kunci"])
        for s in d:
            o = (s["o"] + [""] * 4)[:4]
            w.writerow([s["mk"], s["q"], *o, "ABCD"[s["a"]]])


if __name__ == "__main__":
    d = muat()
    while True:
        p = input("\n[1] Lihat [2] Cari [3] Tambah [4] Ubah [5] Hapus [6] Statistik [7] Ekspor CSV [0] Keluar: ")
        if p == "1":
            for i, s in enumerate(d):
                print(i, s["mk"], "-", s["q"])
        elif p == "2":
            for s in cari_soal(d, input("Kata: ")):
                print(s["mk"], "-", s["q"])
        elif p == "3":
            tambah_soal(d, input("MK: "), input("Soal: "), [input(f"Opsi {x}: ") for x in "ABCD"], int(input("Jawaban (0-3): ")))
        elif p == "4":
            i = int(input("Nomor: "))
            d[i]["q"] = input(f"Soal baru [{d[i]['q']}]: ") or d[i]["q"]
            ubah_soal(d, i, q=d[i]["q"])
        elif p == "5":
            hapus_soal(d, int(input("Nomor: ")))
        elif p == "6":
            for mk, n in per_mk(d).items():
                print(mk, ":", n, "soal")
        elif p == "7":
            ekspor_csv(d)
            print("Tersimpan: bank_soal.csv")
        else:
            break
