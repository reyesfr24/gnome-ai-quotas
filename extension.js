import St from 'gi://St';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Clutter from 'gi://Clutter';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';

const colors=[['#ed906e','#ffcfba'],['#fafaff','#aebbdc']];
const center=Clutter.ActorAlign.CENTER;
const box=(vertical=false,style='')=>new St.BoxLayout({vertical,style});
const label=(text,style='')=>new St.Label({text,style,y_align:center});
const add=(parent,...children)=>children.forEach(c=>parent.add_child(c));
const muted='font-size:12px;';
function button(text,action){
    const b=new St.Button({label:text,can_focus:true,style_class:'button',style:'padding:5px 10px;font-size:13px;'});
    b.connect('clicked',action);
    return b;
}
function canvas(width,height,paint){
    const area=new St.DrawingArea({style:'width:'+width+'px;height:'+height+'px;',x_align:center,y_align:center});
    area.connect('repaint',a=>{
        const c=a.get_context(),[w,h]=a.get_surface_size();
        try{c.scale(w/width,h/height);paint(c,a.get_theme_node().get_foreground_color())}finally{c.$dispose()}
    });
    return area;
}
function themeInk(c,fg,alpha=1){
    c.setSourceRGBA(fg.red/255,fg.green/255,fg.blue/255,alpha);
}
function ink(c,col,alpha=1){
    const n=parseInt(col.slice(1),16);
    c.setSourceRGBA((n>>16)/255,((n>>8)&255)/255,(n&255)/255,alpha);
}
function logo(j){
    return canvas(20,20,(c,fg)=>{
        if(j)themeInk(c,fg);else ink(c,colors[0][0]);
        c.translate(10,10);
        if(!j){
            c.setLineWidth(2.6);
            c.moveTo(-8,7);c.lineTo(-3,-7);c.lineTo(2,7);
            c.moveTo(-6,2);c.lineTo(0,2);c.moveTo(2,-7);c.lineTo(7,7);c.stroke();
        }else{
            c.setLineWidth(1.2);
            for(let i=0;i<6;i++){
                c.moveTo(-3,1.73);c.lineTo(-3,-4.4);
                c.curveTo(-3,-9.6,4,-10.7,6,-6.2);
                c.moveTo(-3,-1.73);c.lineTo(2.5,-4.9);c.stroke();c.rotate(Math.PI/3);
            }
        }
    });
}
function duration(sec){
    let m=Math.ceil(sec/60),h=Math.floor(m/60);
    return h>=24?Math.floor(h/24)+' d '+h%24+' h':(h?h+' h ':'')+m%60+' min';
}
const pct=v=>v==null?'—':String(v).replace('.',',')+'%';
const total=v=>v>=1e6?(v/1e6).toFixed(1).replace('.',',')+' M':v>=1000?Math.round(v/1000)+' mil':String(v);
export default class Quotas extends Extension{
    enable(){
        this.key='5';
        this.data=[{},{}];this.hist=[[],[]];
        this.ind=new PanelMenu.Button(0.5,'Cuotas de IA');
        this.bar=box(false,'spacing:6px;');
        add(this.ind,this.bar);
        this.body=box(true,'spacing:12px;padding:16px;');
        this.ind.menu.box.add_child(this.body);
        this.ind.menu.connect('open-state-changed',(_,open)=>{if(open){this.render();this.refresh()}});
        Main.panel.addToStatusArea(this.uuid,this.ind,0,'right');
        // AppIndicators can insert icons ahead of us after login.
        const right=Main.panel._rightBox;
        const actor=this.ind.container;
        this.watch=right.connect('child-added',()=>{
            if(this.pending)return;
            this.pending=GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE,()=>{
                this.pending=0;
                if(actor.get_parent()===right && right.get_first_child()!==actor)
                    right.set_child_at_index(actor,0);
                return GLib.SOURCE_REMOVE;
            });
        });
        this.render();this.refresh();
        this.timer=GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT,60,()=>{this.refresh();return GLib.SOURCE_CONTINUE});
    }
    async refresh(){
        if(this.proc)return;
        try{
            const p=Gio.Subprocess.new(['/usr/bin/python3','-I',this.path+'/read.py'],Gio.SubprocessFlags.STDOUT_PIPE);
            this.proc=p;
            const result=await new Promise((resolve,reject)=>p.communicate_utf8_async(null,null,(obj,res)=>{
                try{resolve(obj.communicate_utf8_finish(res)[1])}catch(e){reject(e)}
            }));
            if(this.proc!==p)return;
            [this.data,this.hist]=JSON.parse(result);
            this.error=false;
        }catch(e){this.error=true;console.error(e)}
        finally{this.proc=null}
        if(this.ind)this.render();
    }
    render(){
        const k=this.key,keys=[k,k==='5'?'7':'5'],now=Date.now()/1000;
        const val=(j,n)=>{
            const a=this.data[j][n];
            return !a||this.error||now>=(a[2]||a[1]+(n==='5'?18000:604800))?null:a[0];
        };
        this.bar.destroy_all_children();this.body.destroy_all_children();
        const head=box(false,'spacing:7px;'),cards=box(false,'spacing:10px;');
        const title=label('Cuota consumida','font-weight:bold;font-size:17px;');title.x_expand=true;
        add(head,title);
        for(const n of ['5','7']){
            const selected=n===k;
            const b=new St.Button({label:n==='5'?'5 horas':'Semanal',
                can_focus:true,track_hover:true,checked:selected});
            // Use the menu's foreground for both states, even on custom Shell themes.
            const restyle=()=>{
                if(!title.mapped)return;
                const {red,green,blue}=title.get_theme_node().get_foreground_color();
                const rgb=[red,green,blue].join(',');
                const active=b.hover || b.has_key_focus();
                const alpha=(selected?0.17:0.04)+(active?0.08:0);
                b.set_style('padding:5px 10px;border-radius:9px;font-size:13px;'+
                    'font-weight:'+(selected?'bold':'normal')+';color:rgb('+rgb+');'+
                    'background-color:rgba('+rgb+','+alpha+');'+
                    'border:1px solid rgba('+rgb+','+(active?0.7:selected?0.4:0.12)+');');
            };
            title.connect('notify::mapped',restyle);
            title.connect('style-changed',restyle);
            for(const signal of ['notify::hover','key-focus-in','key-focus-out'])
                b.connect(signal,restyle);
            b.connect('clicked',()=>{if(!selected){this.key=n;this.render()}});

            add(head,b);
        }
        add(this.body,head,cards);
        for(let j=0;j<2;j++){
            const main=val(j,k),a=this.data[j][k],age=a?Math.max(0,now-a[1]):0;
            add(this.bar,logo(j),label(pct(main)+(age>1800&&main!=null?'*':''),'font-weight:bold;'+(!j?'padding-right:7px;':'')));
            const card=box(true,'width:224px;padding:13px;spacing:8px;border-radius:16px;');
            card.add_style_class_name('message');
            const name=box(false,'spacing:6px;');name.x_align=center;
            add(name,logo(j),label(j?'Codex':'Claude','font-weight:bold;'));
            const dial=new St.Widget({layout_manager:new Clutter.BinLayout(),x_align:center});
            add(dial,canvas(144,144,(c,fg)=>{
                c.setLineCap(1);
                keys.forEach((n,i)=>{
                    const r=i?47:61;
                    c.setLineWidth(i?6:11);
                    themeInk(c,fg,0.12);c.arc(72,72,r,0,Math.PI*2);c.stroke();
                    const v=val(j,n);
                    if(v>0){if(j)themeInk(c,fg,i?0.58:1);else ink(c,colors[0][i]);c.arc(72,72,r,-Math.PI/2,Math.PI*(v/50-0.5));c.stroke()}
                });
            }));
            const mid=label(pct(main),'font-size:24px;font-weight:bold;');mid.x_align=center;
            add(dial,mid);add(card,name,dial);
            const cap=label('Consumido                  Reinicio en',muted);add(card,cap);
            keys.forEach((n,i)=>{
                const row=box(false,'spacing:6px;'),r=this.data[j][n]?.[2];
                const v=label(pct(val(j,n)),'font-weight:bold;font-size:13px;');v.x_expand=true;
                add(row,label('━', j?'':'color:'+colors[0][i]+';'),label(n==='5'?'5 horas':'Semana','width:56px;font-size:13px;'),v,label(r>now?duration(r-now):'—',muted));
                add(card,row);
            });
            add(card,label(a?'Lectura de hace '+duration(age):'Sin lectura disponible',muted));
            add(cards,card);
        }
        add(this.bar,label(k==='5'?'5 h':'7 d','font-size:12px;'));
        const chart=box(true,'spacing:6px;border-radius:14px;padding:12px;');
        const [a,b]=this.hist,peak=Math.max(1,...a.map((v,i)=>v+b[i]));
        add(chart,label('Tokens locales · últimos 30 días','font-weight:bold;'),canvas(476,64,(c,fg)=>{
            [a.map((v,i)=>v+b[i]),a].forEach((arr,j)=>{
                if(j)ink(c,colors[0][0],0.9);else themeInk(c,fg,0.9);c.moveTo(0,64);
                arr.forEach((v,i)=>c.lineTo(i*476/29,63-60*v/peak));
                c.lineTo(476,64);c.closePath();c.fill();
            });
        }),label('Hoy     Claude   '+total(a[29]||0)+'          Codex   '+total(b[29]||0),muted));
        const foot=box(false,'spacing:8px;');
        const note=label(this.error?'Error de lectura local':'Consumo · * lectura de más de 30 min · — sin dato',muted);note.x_expand=true;
        add(foot,note,button('Actualizar',()=>this.refresh()));
        add(this.body,chart,foot);
    }
    disable(){
        Main.panel._rightBox.disconnect(this.watch);
        if(this.pending)GLib.Source.remove(this.pending);
        this.pending=0;
        GLib.Source.remove(this.timer);
        this.proc?.force_exit();this.proc=null;
        this.ind.destroy();this.ind=null;
        this.body=null;this.bar=null;
    }
}
