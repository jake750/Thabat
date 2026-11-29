# Thabat.rpm for Fedora (and openSUSE, RHEL…), built by .github/workflows/rpm.yml from the release's Thabat-Linux.zip.
#   rpmbuild -bb --define "ver 3.187.0" thabat.spec   (Thabat-Linux.zip and the «thabat» wrapper in ~/rpmbuild/SOURCES)
# Created by jake750_.
%global __brp_python_bytecompile %{nil}
%global __brp_mangle_shebangs %{nil}
%global debug_package %{nil}

Name:           thabat
Version:        %{ver}
Release:        1
Summary:        Plan your day around the five prayers
License:        LicenseRef-Thabat
URL:            https://github.com/jake750/Thabat
BuildArch:      noarch
Source0:        Thabat-Linux.zip
Source1:        thabat
BuildRequires:  unzip
Requires:       bash
Requires:       python3
Recommends:     (chromium unless (google-chrome-stable or microsoft-edge-stable or brave-browser))

%description
Thabat (ثبات) plans your day around the five prayers: prayer times, the mushaf with tafsir, your daily portion and
memorisation, tasks, timer, calendar and notes, in one window. Created by jake750_.
Each user gets their own copy in ~/Thabat the first time they open it, and Thabat keeps that copy up to date by itself.

%prep
%setup -q -c -T
unzip -q %{SOURCE0}

%build

%install
mkdir -p %{buildroot}%{_datadir}/thabat %{buildroot}%{_bindir} %{buildroot}%{_datadir}/applications %{buildroot}%{_datadir}/pixmaps
cp -a Thabat/. %{buildroot}%{_datadir}/thabat/
chmod 0755 %{buildroot}%{_datadir}/thabat/*.sh
install -m 0755 %{SOURCE1} %{buildroot}%{_bindir}/thabat
install -m 0644 Thabat/thabat.png %{buildroot}%{_datadir}/pixmaps/thabat.png
cat > %{buildroot}%{_datadir}/applications/thabat.desktop <<'EOF'
[Desktop Entry]
Type=Application
Name=Thabat
Name[ar]=ثبات
GenericName=Day planner around the prayers
GenericName[ar]=تنظيم اليوم حول الصلاة
Comment=Plan your day around the five prayers. Created by jake750_
Comment[ar]=نظّم يومك حول الصلوات الخمس. من صنع jake750_
Exec=thabat %F
Icon=thabat
Terminal=false
Categories=Office;Utility;
Keywords=prayer;salah;quran;planner;tasks;timer;ثبات;صلاة;قرآن;مهام;
MimeType=application/pdf;
StartupNotify=true
EOF

%files
%{_datadir}/thabat
%{_bindir}/thabat
%{_datadir}/applications/thabat.desktop
%{_datadir}/pixmaps/thabat.png
